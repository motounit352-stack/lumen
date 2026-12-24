import type { Request, Response } from 'express';
import {
  changeStudentPassword,
  getAuthenticatedSession,
  loginStudent,
  refreshStudentSession,
  registerStudent,
  requestPasswordReset,
  resetPasswordWithToken,
} from '../services/auth.service.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import {
  clearAuthCookies,
  generateCsrfToken,
  REFRESH_COOKIE_NAME,
  setAuthCookies,
  setCsrfCookie,
} from '../utils/tokens.js';
import type {
  ChangePasswordInput,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
} from '../validators/auth.validator.js';

export function getCsrf(req: Request, res: Response): Response {
  const token = generateCsrfToken();
  setCsrfCookie(res, token);
  return sendSuccess(req, res, 200, 'CSRF token issued', { csrfToken: token });
}

export async function register(req: Request, res: Response): Promise<Response> {
  const input = req.body as RegisterInput;
  const result = await registerStudent(input);
  const csrfToken = generateCsrfToken();
  setAuthCookies(res, result.accessToken, result.refreshToken, csrfToken);

  return sendSuccess(req, res, 201, 'Account created successfully', {
    user: result.user,
    profile: result.profile,
    csrfToken,
  });
}

export async function login(req: Request, res: Response): Promise<Response> {
  const input = req.body as LoginInput;
  const result = await loginStudent(input);
  const csrfToken = generateCsrfToken();
  setAuthCookies(res, result.accessToken, result.refreshToken, csrfToken);

  return sendSuccess(req, res, 200, 'Signed in successfully', {
    user: result.user,
    profile: result.profile,
    csrfToken,
  });
}

export async function refresh(req: Request, res: Response): Promise<Response> {
  const rawRefresh = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
  if (!rawRefresh) {
    throw new ApiError(401, 'INVALID_REFRESH_TOKEN', 'Refresh session is missing');
  }

  const result = await refreshStudentSession(rawRefresh);
  const csrfToken = generateCsrfToken();
  setAuthCookies(res, result.accessToken, result.refreshToken, csrfToken);

  return sendSuccess(req, res, 200, 'Session refreshed', {
    user: result.user,
    profile: result.profile,
    csrfToken,
  });
}

export async function logout(req: Request, res: Response): Promise<Response> {
  clearAuthCookies(res);
  return sendSuccess(req, res, 200, 'Signed out successfully', { signedOut: true });
}

export async function me(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) {
    throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  }
  const session = await getAuthenticatedSession(req.authUser.userId);
  return sendSuccess(req, res, 200, 'Authenticated session retrieved', session);
}

export async function forgotPassword(req: Request, res: Response): Promise<Response> {
  const input = req.body as ForgotPasswordInput;
  const result = await requestPasswordReset(input);

  return sendSuccess(
    req,
    res,
    200,
    'If an account with that email exists, password reset instructions have been prepared.',
    {
      accepted: true,
      ...(result.devResetToken ? { devResetToken: result.devResetToken } : {}),
    },
  );
}

export async function resetPassword(req: Request, res: Response): Promise<Response> {
  const input = req.body as ResetPasswordInput;
  await resetPasswordWithToken(input);
  clearAuthCookies(res);
  return sendSuccess(req, res, 200, 'Password has been reset successfully. Please sign in.', {
    reset: true,
  });
}

export async function changePassword(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) {
    throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  }
  const input = req.body as ChangePasswordInput;
  await changeStudentPassword(req.authUser.userId, input);
  clearAuthCookies(res);
  return sendSuccess(
    req,
    res,
    200,
    'Password updated successfully. Please sign in again on your devices.',
    { updated: true },
  );
}
