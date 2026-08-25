import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/AppError';
import { fail } from '../types/api';
import { env } from '../../config/env';

/**
 * Centralized error handler. Must be registered last in the Express stack.
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json(fail(err.code, err.message));
    return;
  }

  // Multer file-size / type errors
  if (err instanceof Error && err.name === 'MulterError') {
    res.status(400).json(fail('UPLOAD_ERROR', err.message));
    return;
  }

  console.error('[error]', err);
  const message = env.isDev && err instanceof Error ? err.message : 'Internal server error';
  res.status(500).json(fail('INTERNAL_ERROR', message));
}
