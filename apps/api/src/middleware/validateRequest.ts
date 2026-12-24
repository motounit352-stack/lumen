import type { NextFunction, Request, Response } from 'express';
import type { ZodTypeAny } from 'zod';
import { ApiError } from '../utils/ApiError.js';

interface ValidationSchemas {
  body?: ZodTypeAny;
  query?: ZodTypeAny;
  params?: ZodTypeAny;
}

export function validateRequest(schemas: ValidationSchemas) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (schemas.params) {
      const parsed = schemas.params.safeParse(req.params);
      if (!parsed.success) {
        return next(
          new ApiError(400, 'VALIDATION_ERROR', 'Invalid route parameters', parsed.error.issues),
        );
      }
      req.params = parsed.data;
    }

    if (schemas.query) {
      const parsed = schemas.query.safeParse(req.query);
      if (!parsed.success) {
        return next(
          new ApiError(400, 'VALIDATION_ERROR', 'Invalid query parameters', parsed.error.issues),
        );
      }
    }

    if (schemas.body) {
      const parsed = schemas.body.safeParse(req.body);
      if (!parsed.success) {
        return next(
          new ApiError(400, 'VALIDATION_ERROR', 'Request validation failed', parsed.error.issues),
        );
      }
      req.body = parsed.data;
    }

    next();
  };
}
