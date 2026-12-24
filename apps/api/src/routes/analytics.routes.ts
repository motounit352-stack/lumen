import { Router } from 'express';
import { requireAuth, requireDatabase } from '../middleware/auth.js';
import { getDashboardSummary, getProgressAnalytics } from '../services/analytics.service.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const analyticsRouter = Router();
analyticsRouter.use(requireDatabase, requireAuth);

analyticsRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
    const days = Math.min(365, Math.max(1, Number(req.query.days) || 30));
    const analytics = await getProgressAnalytics(req.authUser.userId, days);
    return sendSuccess(req, res, 200, 'Progress analytics retrieved', { analytics });
  }),
);

analyticsRouter.get(
  '/dashboard',
  asyncHandler(async (req, res) => {
    if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
    const dashboard = await getDashboardSummary(req.authUser.userId);
    return sendSuccess(req, res, 200, 'Dashboard summary retrieved', { dashboard });
  }),
);
