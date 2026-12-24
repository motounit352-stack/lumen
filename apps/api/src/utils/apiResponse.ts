import type { Request, Response } from 'express';
import type { ApiSuccessBody } from '../types/api.types.js';

export function sendSuccess<T>(
  req: Request,
  res: Response,
  statusCode: number,
  message: string,
  data: T,
): Response<ApiSuccessBody<T>> {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    meta: {
      requestId: req.requestId ?? 'unknown',
      timestamp: new Date().toISOString(),
    },
  });
}
