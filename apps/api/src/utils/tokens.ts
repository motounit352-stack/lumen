import { createHash, randomBytes, randomUUID } from 'node:crypto';
import type { CookieOptions, Response } from 'express';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.js';

export const ACCESS_COOKIE_NAME = 'lumen_access_token';
export const REFRESH_COOKIE_NAME = 'lumen_refresh_token';
export const CSRF_COOKIE_NAME = 'lumen_csrf_token';

export interface AccessTokenPayload {
  sub: string;
  sv: number;
  type: 'access';
}

export interface RefreshTokenPayload {
  sub: string;
  sv: number;
  jti: string;
  type: 'refresh';
}

export function signAccessToken(userId: string, sessionVersion: number): string {
  const payload: AccessTokenPayload = { sub: userId, sv: sessionVersion, type: 'access' };
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.ACCESS_TOKEN_TTL as SignOptions['expiresIn'],
  });
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessTokenPayload;
  if (decoded.type !== 'access' || !decoded.sub) {
    throw new Error('Invalid access token');
  }
  return decoded;
}

export function signRefreshToken(userId: string, sessionVersion: number): string {
  const payload: RefreshTokenPayload = {
    sub: userId,
    sv: sessionVersion,
    jti: randomUUID(),
    type: 'refresh',
  };
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.REFRESH_TOKEN_TTL as SignOptions['expiresIn'],
  });
}

export function verifyRefreshToken(token: string): RefreshTokenPayload {
  const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET) as RefreshTokenPayload;
  if (decoded.type !== 'refresh' || !decoded.sub) {
    throw new Error('Invalid refresh token');
  }
  return decoded;
}

export function generateCsrfToken(): string {
  return randomBytes(24).toString('hex');
}

export function generateOpaqueResetToken(): string {
  return randomBytes(32).toString('hex');
}

export function hashOpaqueToken(rawToken: string): string {
  return createHash('sha256').update(rawToken).digest('hex');
}

function getBaseCookieOptions(): CookieOptions {
  const isProd = env.NODE_ENV === 'production';
  return {
    sameSite: 'lax',
    secure: isProd,
    path: '/',
  };
}

export function setCsrfCookie(res: Response, csrfToken: string): void {
  res.cookie(CSRF_COOKIE_NAME, csrfToken, {
    ...getBaseCookieOptions(),
    httpOnly: false,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export function setAuthCookies(
  res: Response,
  accessToken: string,
  refreshToken: string,
  csrfToken: string,
): void {
  const base = getBaseCookieOptions();

  res.cookie(ACCESS_COOKIE_NAME, accessToken, {
    ...base,
    httpOnly: true,
    maxAge: 15 * 60 * 1000,
  });

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...base,
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  setCsrfCookie(res, csrfToken);
}

export function clearAuthCookies(res: Response): void {
  const base = getBaseCookieOptions();
  res.clearCookie(ACCESS_COOKIE_NAME, { ...base, httpOnly: true });
  res.clearCookie(REFRESH_COOKIE_NAME, { ...base, httpOnly: true });
  res.clearCookie(CSRF_COOKIE_NAME, { ...base, httpOnly: false });
}
