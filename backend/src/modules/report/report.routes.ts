import { Router, Request, Response, NextFunction } from 'express';
import { authenticate, AuthenticatedRequest } from '../../shared/middleware/authenticate';
import { ok } from '../../shared/types/api';
import { interviewRepository } from '../interview/interview.repository';
import { NotFoundError, ForbiddenError } from '../../shared/errors/AppError';

const router = Router();

router.use(authenticate);

router.get('/:sessionId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = (req as AuthenticatedRequest).user;
    const sessionId = Number(req.params.sessionId);
    const session = await interviewRepository.findSessionById(sessionId);
    if (!session) throw new NotFoundError('Session not found');
    if (session.userId !== userId) throw new ForbiddenError('Not your report');

    const report = await interviewRepository.findReportBySession(sessionId);
    if (!report) throw new NotFoundError('Report not ready yet — end the interview first');

    res.status(200).json(
      ok({
        sessionId: report.sessionId,
        overallScore: report.overallScore,
        scores: {
          communication: report.communication,
          grammar: report.grammar,
          pronunciation: report.pronunciation,
          articulation: report.articulation,
          confidence: report.confidence,
          fluency: report.fluency,
          technicalKnowledge: report.technicalKnowledge,
        },
        strengths: report.strengthsJson,
        weaknesses: report.weaknessesJson,
        suggestedPractice: report.suggestedPracticeJson,
        createdAt: report.createdAt,
      }),
    );
  } catch (err) {
    next(err);
  }
});

export default router;
