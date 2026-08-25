import { Request, Response, NextFunction } from 'express';
import { ok } from '../../shared/types/api';
import { AuthenticatedRequest } from '../../shared/middleware/authenticate';
import { authService, AuthService } from './auth.service';
import { LoginDto, RegisterDto } from './auth.dto';

/**
 * Thin HTTP adapter — parses request, delegates to AuthService, returns envelope.
 */
export class AuthController {
  constructor(private readonly service: AuthService = authService) {}

  register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.service.register(req.body as RegisterDto);
      res.status(201).json(ok(result));
    } catch (err) {
      next(err);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.service.login(req.body as LoginDto);
      res.status(200).json(ok(result));
    } catch (err) {
      next(err);
    }
  };

  me = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = (req as AuthenticatedRequest).user;
      const profile = await this.service.getProfile(userId);
      res.status(200).json(ok(profile));
    } catch (err) {
      next(err);
    }
  };
}

export const authController = new AuthController();
