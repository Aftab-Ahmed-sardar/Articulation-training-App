import { Request, Response, NextFunction } from 'express';
import { ok } from '../../shared/types/api';
import { AuthenticatedRequest } from '../../shared/middleware/authenticate';
import { interviewService, InterviewService } from './interview.service';
import { CreateInterviewDto } from './interview.dto';

export class InterviewController {
  constructor(private readonly service: InterviewService = interviewService) {}

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = (req as AuthenticatedRequest).user;
      const detail = await this.service.createSession(userId, req.body as CreateInterviewDto);
      res.status(201).json(ok(detail));
    } catch (err) {
      next(err);
    }
  };

  list = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = (req as AuthenticatedRequest).user;
      const sessions = await this.service.listSessions(userId);
      res.status(200).json(ok(sessions));
    } catch (err) {
      next(err);
    }
  };

  getOne = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = (req as AuthenticatedRequest).user;
      const id = Number(req.params.id);
      const detail = await this.service.getSessionDetail(id, userId);
      res.status(200).json(ok(detail));
    } catch (err) {
      next(err);
    }
  };

  /**
   * Text-answer path (also used after client-side STT or when Whisper is offline).
   */
  answer = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = (req as AuthenticatedRequest).user;
      const id = Number(req.params.id);
      const { text, audioUrl } = req.body as { text: string; audioUrl?: string };
      const result = await this.service.processAnswer(id, userId, text, audioUrl);
      res.status(200).json(ok(result));
    } catch (err) {
      next(err);
    }
  };

  /**
   * Multipart audio answer: Whisper STT → coach reply.
   */
  answerAudio = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = (req as AuthenticatedRequest).user;
      const id = Number(req.params.id);
      const file = req.file;
      if (!file) {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'audio file required' } });
        return;
      }

      const absolutePath = file.path;
      const transcript = await this.service.transcribeAudioFile(absolutePath);
      const audioUrl = `/media/${file.filename}`;
      const result = await this.service.processAnswer(id, userId, transcript, audioUrl);
      res.status(200).json(ok({ ...result, transcript }));
    } catch (err) {
      next(err);
    }
  };

  end = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = (req as AuthenticatedRequest).user;
      const id = Number(req.params.id);
      const detail = await this.service.endSession(id, userId);
      res.status(200).json(ok(detail));
    } catch (err) {
      next(err);
    }
  };
}

export const interviewController = new InterviewController();
