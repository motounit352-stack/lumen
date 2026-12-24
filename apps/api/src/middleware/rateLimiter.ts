import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

function rateLimitHandler(code: string, message: string) {
  return (
    req: { requestId?: string },
    res: { status: (s: number) => { json: (b: unknown) => void } },
  ) => {
    res.status(429).json({
      success: false,
      error: {
        code,
        message,
      },
      meta: {
        requestId: req.requestId ?? 'unknown',
        timestamp: new Date().toISOString(),
      },
    });
  };
}

export const globalRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  limit: env.RATE_LIMIT_MAX,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: rateLimitHandler(
    'RATE_LIMITED',
    'Too many requests. Please wait before trying again.',
  ),
});

export const authRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  limit: env.AUTH_RATE_LIMIT_MAX,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: rateLimitHandler(
    'AUTH_RATE_LIMITED',
    'Too many authentication attempts. Please wait 15 minutes and try again.',
  ),
});

export const aiRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  limit: env.AI_RATE_LIMIT_MAX,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: rateLimitHandler(
    'AI_RATE_LIMITED',
    'Too many AI requests in a short window. Please wait a few minutes before asking again.',
  ),
});
