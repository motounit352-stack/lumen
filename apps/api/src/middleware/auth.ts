import { timingSafeEqual } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { isDatabaseConnected } from '../database/connection.js';
import { UserModel } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import {
  ACCESS_COOKIE_NAME,
  CSRF_COOKIE_NAME,
  verifyAccessToken,
} from '../utils/tokens.js';

export function requireDatabase(_req: Request, _res: Response, next: NextFunction): void {
  if (!isDatabaseConnected()) {
    return next(
      new ApiError(
        503,
        'DATABASE_UNAVAILABLE',
        'Database service is currently unavailable. Please configure MONGODB_URI or try again later.',
      ),
    );
  }
  next();
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const token = req.cookies?.[ACCESS_COOKIE_NAME] as string | undefined;
  if (!token) {
    return next(new ApiError(401, 'UNAUTHORIZED', 'Authentication is required'));
  }

  try {
    const payload = verifyAccessToken(token);
    const user = await UserModel.findById(payload.sub)
      .select('_id role status subscriptionTier sessionVersion')
      .lean();

    if (!user || user.status !== 'active' || user.sessionVersion !== payload.sv) {
      return next(new ApiError(401, 'UNAUTHORIZED', 'Session is invalid or expired'));
    }

    req.authUser = {
      userId: String(user._id),
      role: user.role,
      subscriptionTier: user.subscriptionTier,
      sessionVersion: user.sessionVersion,
    };
    next();
  } catch {
    next(new ApiError(401, 'UNAUTHORIZED', 'Session is invalid or expired'));
  }
}

export function requireCsrf(req: Request, _res: Response, next: NextFunction): void {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }

  const cookieToken = req.cookies?.[CSRF_COOKIE_NAME] as string | undefined;
  const headerToken = req.header('X-CSRF-Token');

  if (!cookieToken || !headerToken) {
    return next(new ApiError(403, 'CSRF_TOKEN_INVALID', 'Missing CSRF verification token'));
  }

  const a = Buffer.from(cookieToken);
  const b = Buffer.from(headerToken);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return next(new ApiError(403, 'CSRF_TOKEN_INVALID', 'Invalid CSRF verification token'));
  }

  next();
}
