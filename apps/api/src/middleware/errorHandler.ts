import type { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/ApiError.js';
import { logger } from '../utils/logger.js';

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): Response {
  const requestId = req.requestId ?? 'unknown';

  if (err instanceof ApiError) {
    if (err.statusCode >= 500) {
      logger.error('Operational server error', {
        requestId,
        code: err.code,
        message: err.message,
      });
    }
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        ...(err.details !== undefined ? { details: err.details } : {}),
      },
      meta: {
        requestId,
        timestamp: new Date().toISOString(),
      },
    });
  }

  // Handle malformed JSON body syntax errors cleanly
  if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_JSON',
        message: 'Malformed JSON request body',
      },
      meta: {
        requestId,
        timestamp: new Date().toISOString(),
      },
    });
  }

  const unexpected = err instanceof Error ? err : new Error('Unknown error');
  logger.error('Unhandled error', {
    requestId,
    errorName: unexpected.name,
    message: unexpected.message,
  });

  return res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected internal error occurred',
    },
    meta: {
      requestId,
      timestamp: new Date().toISOString(),
    },
  });
}
