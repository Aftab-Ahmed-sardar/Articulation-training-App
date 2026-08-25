import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';
import { ValidationError } from '../errors/AppError';

type RequestPart = 'body' | 'query' | 'params';

/**
 * Validates req.body / query / params against a Zod schema.
 * Replaces the part with the parsed (typed + coerced) value.
 */
export function validate(schema: ZodSchema, part: RequestPart = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[part]);
    if (!result.success) {
      const message = result.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ');
      next(new ValidationError(message));
      return;
    }
    // Assign parsed value so controllers receive coerced types
    (req as Request & Record<string, unknown>)[part] = result.data;
    next();
  };
}
