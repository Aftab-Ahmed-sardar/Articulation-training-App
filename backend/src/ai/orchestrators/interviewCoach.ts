import { z } from 'zod';
import { ChatMessage, ILLMProvider } from '../ports';
import { CorrectionPayload } from '../../database/models/InterviewTurn';
import {
  buildInterviewSystemPrompt,
  buildOpeningUserMessage,
  buildReportSystemPrompt,
} from '../prompts/interview.prompts';

export const coachTurnSchema = z.object({
  acknowledgement: z.string(),
  correction: z.object({
    needed: z.boolean(),
    original: z.string().optional().default(''),
    natural: z.string().optional().default(''),
    explanation: z.string().optional().default(''),
  }),
  nextQuestion: z.string().min(1),
  spokenReply: z.string().min(1),
  technicalSignals: z
    .object({
      relevance: z.number().min(0).max(1).optional().default(0.5),
      depth: z.number().min(0).max(1).optional().default(0.5),
    })
    .optional()
    .default({ relevance: 0.5, depth: 0.5 }),
  shouldEnd: z.boolean().optional().default(false),
});

export type CoachTurnResult = z.infer<typeof coachTurnSchema>;

export const reportSchema = z.object({
  overallScore: z.number().min(0).max(100),
  communication: z.number().min(0).max(100),
  grammar: z.number().min(0).max(100),
  pronunciation: z.number().min(0).max(100),
  articulation: z.number().min(0).max(100),
  confidence: z.number().min(0).max(100),
  fluency: z.number().min(0).max(100),
  technicalKnowledge: z.number().min(0).max(100),
  strengths: z.array(z.string()).default([]),
  weaknesses: z.array(z.string()).default([]),
  suggestedPractice: z.array(z.string()).default([]),
});

export type ReportAnalysis = z.infer<typeof reportSchema>;

export interface SessionContext {
  jobTitle: string;
  experienceLevel: string;
  language: string;
}

export interface HistoryTurn {
  role: 'ai' | 'user';
  text: string;
}

/**
 * Interview Coach orchestrator — builds prompts, calls LLM, validates JSON,
 * and falls back to a deterministic local coach when Ollama is unavailable.
 */
export class InterviewCoachOrchestrator {
  constructor(private readonly llm: ILLMProvider) {}

  async generateOpening(ctx: SessionContext): Promise<CoachTurnResult> {
    const available = await this.llm.isAvailable();
    if (!available) {
      return this.fallbackOpening(ctx);
    }

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: buildInterviewSystemPrompt(ctx),
      },
      {
        role: 'user',
        content: buildOpeningUserMessage(ctx),
      },
    ];

    try {
      const response = await this.llm.chat(messages, { json: true, temperature: 0.4 });
      return this.parseCoachTurn(response.content, () => this.fallbackOpening(ctx));
    } catch (err) {
      console.warn('[InterviewCoach] opening LLM failed, using fallback:', err);
      return this.fallbackOpening(ctx);
    }
  }

  async generateReply(
    ctx: SessionContext,
    history: HistoryTurn[],
    userAnswer: string,
  ): Promise<CoachTurnResult> {
    const available = await this.llm.isAvailable();
    if (!available) {
      return this.fallbackReply(ctx, history, userAnswer);
    }

    const messages: ChatMessage[] = [
      { role: 'system', content: buildInterviewSystemPrompt(ctx) },
      ...history.map((t) => ({
        role: (t.role === 'ai' ? 'assistant' : 'user') as 'assistant' | 'user',
        content: t.text,
      })),
      {
        role: 'user',
        content: `Candidate answer:\n"""${userAnswer}"""\n\nRespond as the interviewer+coach. Return JSON only.`,
      },
    ];

    try {
      const response = await this.llm.chat(messages, { json: true, temperature: 0.45 });
      const parsed = this.parseCoachTurn(response.content, () =>
        this.fallbackReply(ctx, history, userAnswer),
      );
      return this.enforceSingleQuestion(parsed);
    } catch (err) {
      console.warn('[InterviewCoach] reply LLM failed, using fallback:', err);
      return this.fallbackReply(ctx, history, userAnswer);
    }
  }

  async generateReport(ctx: SessionContext, history: HistoryTurn[]): Promise<ReportAnalysis> {
    const transcript = history
      .map((t) => `${t.role === 'ai' ? 'Interviewer' : 'Candidate'}: ${t.text}`)
      .join('\n');

    const available = await this.llm.isAvailable();
    if (!available) {
      return this.fallbackReport(ctx, history);
    }

    try {
      const response = await this.llm.chat(
        [
          { role: 'system', content: buildReportSystemPrompt() },
          {
            role: 'user',
            content: `Job: ${ctx.jobTitle}\nExperience: ${ctx.experienceLevel}\n\nTranscript:\n${transcript}`,
          },
        ],
        { json: true, temperature: 0.2 },
      );
      return this.parseReport(response.content, () => this.fallbackReport(ctx, history));
    } catch (err) {
      console.warn('[InterviewCoach] report LLM failed, using fallback:', err);
      return this.fallbackReport(ctx, history);
    }
  }

  private parseCoachTurn(raw: string, fallback: () => CoachTurnResult): CoachTurnResult {
    try {
      const json = extractJson(raw);
      const parsed = coachTurnSchema.parse(json);
      return this.enforceSingleQuestion(parsed);
    } catch {
      return fallback();
    }
  }

  private parseReport(raw: string, fallback: () => ReportAnalysis): ReportAnalysis {
    try {
      const json = extractJson(raw);
      return reportSchema.parse(json);
    } catch {
      return fallback();
    }
  }

  /** Keep only the first question mark segment if the model asks multiple. */
  private enforceSingleQuestion(turn: CoachTurnResult): CoachTurnResult {
    const q = turn.nextQuestion.trim();
    const parts = q.split('?').filter((p) => p.trim().length > 0);
    if (parts.length <= 1) return turn;

    const first = `${parts[0].trim()}?`;
    return {
      ...turn,
      nextQuestion: first,
      spokenReply: turn.spokenReply.includes(q)
        ? turn.spokenReply.replace(q, first)
        : `${turn.acknowledgement} ${first}`.trim(),
    };
  }

  private fallbackOpening(ctx: SessionContext): CoachTurnResult {
    const nextQuestion = 'Tell me about yourself.';
    const spokenReply = `Hello. Today I will conduct your ${ctx.jobTitle} interview. Please answer naturally. I will help improve your English and pronunciation while we talk. Let's begin. ${nextQuestion}`;
    return {
      acknowledgement: 'Hello.',
      correction: { needed: false, original: '', natural: '', explanation: '' },
      nextQuestion,
      spokenReply,
      technicalSignals: { relevance: 1, depth: 0.5 },
      shouldEnd: false,
    };
  }

  private fallbackReply(
    ctx: SessionContext,
    history: HistoryTurn[],
    userAnswer: string,
  ): CoachTurnResult {
    const userTurns = history.filter((h) => h.role === 'user').length + 1;
    const correction = suggestSimpleCorrection(userAnswer);
    const followUps = followUpBank(ctx.jobTitle);
    const shouldEnd = userTurns >= 7;
    const nextQuestion = shouldEnd
      ? 'Thank you for your time today. Do you have any questions for me before we wrap up?'
      : followUps[userTurns % followUps.length];

    const spokenParts = ['Good answer.'];
    if (correction.needed && correction.natural) {
      spokenParts.push(`A more natural sentence is: "${correction.natural}".`);
    }
    spokenParts.push(nextQuestion);

    return {
      acknowledgement: 'Good answer.',
      correction,
      nextQuestion,
      spokenReply: spokenParts.join(' '),
      technicalSignals: {
        relevance: 0.7,
        depth: Math.min(1, 0.4 + userTurns * 0.05),
      },
      shouldEnd,
    };
  }

  private fallbackReport(ctx: SessionContext, history: HistoryTurn[]): ReportAnalysis {
    const userAnswers = history.filter((h) => h.role === 'user');
    const avgLen =
      userAnswers.reduce((sum, t) => sum + t.text.split(/\s+/).length, 0) /
      Math.max(userAnswers.length, 1);

    const fluency = clamp(45 + Math.min(40, avgLen * 2));
    const communication = clamp(50 + userAnswers.length * 5);
    const technicalKnowledge = clamp(48 + userAnswers.length * 4);
    const grammar = clamp(55 + (avgLen > 8 ? 10 : 0));
    const overall = Math.round(
      (communication + grammar + technicalKnowledge + fluency) / 4,
    );

    return {
      overallScore: overall,
      communication,
      grammar,
      pronunciation: 60,
      articulation: 58,
      confidence: clamp(50 + userAnswers.length * 4),
      fluency,
      technicalKnowledge,
      strengths: [
        `Showed up prepared for a ${ctx.jobTitle} conversation`,
        userAnswers.length > 3 ? 'Provided multiple detailed answers' : 'Engaged with the interviewer',
      ],
      weaknesses: [
        'Continue practicing natural full sentences under interview pressure',
        'Add more concrete project examples with outcomes',
      ],
      suggestedPractice: [
        'Practice “Tell me about yourself” in 60–90 seconds',
        `Review core ${ctx.jobTitle} concepts and explain them aloud`,
        'Record yourself answering and listen for missing articles and plurals',
      ],
    };
  }
}

function extractJson(raw: string): unknown {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = fenced ? fenced[1].trim() : trimmed;
  const start = body.indexOf('{');
  const end = body.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('No JSON object found');
  return JSON.parse(body.slice(start, end + 1));
}

function clamp(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

function suggestSimpleCorrection(
  answer: string,
): CoachTurnResult['correction'] {
  const text = answer.trim();

  // "I have four year experience React Native" → natural interview sentence
  const yearsWord = text.match(
    /\b(i have|i've)\s+(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s+years?\s+experience\b/i,
  );
  if (yearsWord || /\byear\s+experience\b/i.test(text)) {
    const amountMatch = text.match(
      /(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s+years?/i,
    );
    const amount = amountMatch ? amountMatch[1] : 'some';
    const plural = amount === '1' || /^one$/i.test(amount) ? 'year' : 'years';
    const roleMatch = text.match(
      /\b(react native|node\.?js|flutter|full\s*stack|android|ios)\b/i,
    );
    const role = roleMatch ? titleCaseRole(roleMatch[1]) : 'software';
    const natural = `I have ${amount} ${plural} of experience as a ${role} Developer.`;
    return {
      needed: true,
      original: text,
      natural,
      explanation:
        "Use plural 'years', the phrase 'years of experience', and 'as a … Developer'.",
    };
  }

  if (
    /\bi have\b.*\bexperience\b/i.test(text) &&
    !/\bas a\b/i.test(text) &&
    !/\byears? of experience\b/i.test(text)
  ) {
    return {
      needed: true,
      original: text,
      natural: text.replace(/\bexperience\b/i, 'experience as a developer in'),
      explanation: "Add 'as a …' to sound more natural in interviews.",
    };
  }

  return { needed: false, original: '', natural: '', explanation: '' };
}

function titleCaseRole(role: string): string {
  if (/react\s*native/i.test(role)) return 'React Native';
  if (/node/i.test(role)) return 'Node.js';
  if (/flutter/i.test(role)) return 'Flutter';
  if (/full\s*stack/i.test(role)) return 'Full Stack';
  return role.replace(/\b\w/g, (c) => c.toUpperCase());
}

function followUpBank(jobTitle: string): string[] {
  return [
    `Now tell me about your latest ${jobTitle} project.`,
    'What was the most challenging bug you solved recently?',
    'How do you approach performance optimization in your work?',
    'Describe how you collaborate with designers and backend engineers.',
    'How do you ensure code quality and testing?',
    'Tell me about a time you had to learn a new technology quickly.',
    `What ${jobTitle} concepts are you strongest in, and why?`,
  ];
}

export function toCorrectionPayload(
  correction: CoachTurnResult['correction'],
): CorrectionPayload | null {
  if (!correction.needed) return null;
  return {
    needed: true,
    original: correction.original || undefined,
    natural: correction.natural || undefined,
    explanation: correction.explanation || undefined,
  };
}
