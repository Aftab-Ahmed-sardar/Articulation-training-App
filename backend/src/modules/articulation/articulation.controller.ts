import { Request, Response, NextFunction } from 'express';
import { ok } from '../../shared/types/api';
import { AuthenticatedRequest } from '../../shared/middleware/authenticate';
import { articulationService, ArticulationService } from './articulation.service';
import { AttemptDto, StartSessionDto } from './articulation.dto';

export class ArticulationController {
  constructor(private readonly service: ArticulationService = articulationService) {}

  listCategories = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.listCategories();
      res.status(200).json(ok(data));
    } catch (err) {
      next(err);
    }
  };

  listItems = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const categoryId = Number(req.params.id);
      const data = await this.service.listItems(categoryId);
      res.status(200).json(ok(data));
    } catch (err) {
      next(err);
    }
  };

  start = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { userId } = (req as AuthenticatedRequest).user;
      const data = await this.service.startSession(userId, req.body as StartSessionDto);
      res.status(201).json(ok(data));
    } catch (err) {
      next(err);
    }
  };

  getSession = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { userId } = (req as AuthenticatedRequest).user;
      const id = Number(req.params.id);
      const data = await this.service.getSession(id, userId);
      res.status(200).json(ok(data));
    } catch (err) {
      next(err);
    }
  };

  attempt = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { userId } = (req as AuthenticatedRequest).user;
      const id = Number(req.params.id);
      const data = await this.service.submitAttempt(id, userId, req.body as AttemptDto);
      res.status(200).json(ok(data));
    } catch (err) {
      next(err);
    }
  };

  attemptAudio = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { userId } = (req as AuthenticatedRequest).user;
      const id = Number(req.params.id);
      const file = req.file;
      if (!file) {
        res.status(400).json({
          success: false,
          error: { code: 'VALIDATION_ERROR', message: 'audio file required' },
        });
        return;
      }

      const data = await this.service.submitAudioAttempt(
        id,
        userId,
        file.path,
        `/media/${file.filename}`,
      );
      res.status(200).json(ok({ ...data, transcript: data.attempt.userTranscript }));
    } catch (err) {
      next(err);
    }
  };

  replay = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { userId } = (req as AuthenticatedRequest).user;
      const id = Number(req.params.id);
      const data = await this.service.replayModelAudio(id, userId);
      res.status(200).json(ok(data));
    } catch (err) {
      next(err);
    }
  };

  end = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { userId } = (req as AuthenticatedRequest).user;
      const id = Number(req.params.id);
      const data = await this.service.endSession(id, userId);
      res.status(200).json(ok(data));
    } catch (err) {
      next(err);
    }
  };
}

export const articulationController = new ArticulationController();
