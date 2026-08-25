import { z } from 'zod';
import { ChatMessage, ILLMProvider } from '../ports';
import { ArticulationFeedbackPayload } from '../../database/models/ArticulationAttempt';
import { ArticulationItem } from '../../database/models/ArticulationItem';

const feedbackSchema = z.object({
  score: z.number().min(0).max(100),
  passed: z.boolean(),
  transcript: z.string(),
  mouthPositionTip: z.string(),
  coachingNotes: z.string(),
  spokenReply: z.string(),
  issues: z.array(z.string()).default([]),
});

const PASS_THRESHOLD = 70;

/**
 * Articulation Coach — scores a repetition against the target word/sound
 * and returns mouth-position coaching. Falls back to heuristic scoring
 * when Ollama is offline.
 */
export class ArticulationCoachOrchestrator {
  constructor(private readonly llm: ILLMProvider) {}

  async evaluate(input: {
    item: ArticulationItem;
    categoryTitle: string;
    userTranscript: string;
  }): Promise<ArticulationFeedbackPayload> {
    const available = await this.llm.isAvailable();
    if (!available) {
      return this.fallbackEvaluate(input);
    }

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: `You are an expert English articulation and pronunciation coach for software engineers preparing for interviews.
Be encouraging, specific, and practical about mouth position.
Return ONLY valid JSON:
{
  "score": 0-100,
  "passed": true/false (true if score >= ${PASS_THRESHOLD}),
  "transcript": "normalized user attempt",
  "mouthPositionTip": "concrete mouth/tongue/lip instruction",
  "coachingNotes": "1-3 short coaching sentences",
  "spokenReply": "what you say aloud: feedback + ask to repeat OR praise and move on",
  "issues": ["short issue tags"]
}
Do not wrap in markdown.`,
      },
      {
        role: 'user',
        content: `Category: ${input.categoryTitle}
Target text: ${input.item.text}
IPA: ${input.item.ipa ?? 'n/a'}
Canonical mouth tip: ${input.item.tipMouthPosition}
User said (transcript): """${input.userTranscript}"""

Score how closely they pronounced the target. Prefer the canonical mouth tip when coaching.`,
      },
    ];

    try {
      const response = await this.llm.chat(messages, { json: true, temperature: 0.3 });
      const json = extractJson(response.content);
      const parsed = feedbackSchema.parse(json);
      return {
        ...parsed,
        passed: parsed.score >= PASS_THRESHOLD ? parsed.passed || true : false,
      };
    } catch (err) {
      console.warn('[ArticulationCoach] LLM failed, using fallback:', err);
      return this.fallbackEvaluate(input);
    }
  }

  buildModelPrompt(item: ArticulationItem): string {
    const ipa = item.ipa ? ` ${item.ipa}` : '';
    return `Listen carefully. The target is: ${item.text}.${ipa} Now you try. Repeat after me: ${item.text}.`;
  }

  private fallbackEvaluate(input: {
    item: ArticulationItem;
    categoryTitle: string;
    userTranscript: string;
  }): ArticulationFeedbackPayload {
    const target = normalize(input.item.text);
    const said = normalize(input.userTranscript);
    const score = similarityScore(target, said);
    const passed = score >= PASS_THRESHOLD;

    const mouthPositionTip = input.item.tipMouthPosition;
    const issues: string[] = [];
    if (score < 40) issues.push('far_from_target');
    else if (score < PASS_THRESHOLD) issues.push('needs_clearer_articulation');
    if (!said.includes(target.split(/\s+/)[0] ?? target)) {
      issues.push('missing_key_sounds');
    }

    const coachingNotes = passed
      ? `Nice work on “${input.item.text}”. Keep that mouth position consistent in full sentences.`
      : `Almost — focus on “${input.item.text}”. ${input.item.tipNotes ?? 'Slow down and exaggerate the target sound once, then say it naturally.'}`;

    const spokenReply = passed
      ? `Good pronunciation of ${input.item.text}. ${coachingNotes} Let's continue.`
      : `Please try again. ${mouthPositionTip} Repeat: ${input.item.text}.`;

    return {
      score,
      passed,
      transcript: input.userTranscript.trim(),
      mouthPositionTip,
      coachingNotes,
      spokenReply,
      issues,
    };
  }
}

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Lightweight token + edit similarity for offline scoring (0–100). */
function similarityScore(target: string, said: string): number {
  if (!said) return 0;
  if (said === target) return 100;
  if (said.includes(target) || target.includes(said)) return 88;

  const tTokens = target.split(' ');
  const sTokens = said.split(' ');
  let hit = 0;
  for (const t of tTokens) {
    if (sTokens.some((s) => s === t || editDistance(s, t) <= 1)) hit += 1;
  }
  const tokenScore = (hit / Math.max(tTokens.length, 1)) * 70;

  const dist = editDistance(target.replace(/\s/g, ''), said.replace(/\s/g, ''));
  const maxLen = Math.max(target.replace(/\s/g, '').length, 1);
  const editScore = Math.max(0, 1 - dist / maxLen) * 30;

  return Math.round(Math.min(100, tokenScore + editScore));
}

function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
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

export { PASS_THRESHOLD };
