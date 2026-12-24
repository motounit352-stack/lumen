import { Router } from 'express';
import {
  changePassword,
  forgotPassword,
  getCsrf,
  login,
  logout,
  me,
  refresh,
  register,
  resetPassword,
} from '../controllers/auth.controller.js';
import { requireAuth, requireCsrf, requireDatabase } from '../middleware/auth.js';
import { authRateLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from '../validators/auth.validator.js';

export const authRouter = Router();

authRouter.get('/csrf', getCsrf);

authRouter.post(
  '/register',
  authRateLimiter,
  requireDatabase,
  validateRequest({ body: registerSchema }),
  asyncHandler(register),
);

authRouter.post(
  '/login',
  authRateLimiter,
  requireDatabase,
  validateRequest({ body: loginSchema }),
  asyncHandler(login),
);

authRouter.post('/refresh', requireDatabase, requireCsrf, asyncHandler(refresh));

authRouter.post('/logout', requireCsrf, asyncHandler(logout));

authRouter.get('/me', requireDatabase, requireAuth, asyncHandler(me));

authRouter.post(
  '/forgot-password',
  authRateLimiter,
  requireDatabase,
  validateRequest({ body: forgotPasswordSchema }),
  asyncHandler(forgotPassword),
);

authRouter.post(
  '/reset-password',
  authRateLimiter,
  requireDatabase,
  validateRequest({ body: resetPasswordSchema }),
  asyncHandler(resetPassword),
);

authRouter.post(
  '/change-password',
  requireDatabase,
  requireAuth,
  requireCsrf,
  validateRequest({ body: changePasswordSchema }),
  asyncHandler(changePassword),
);
