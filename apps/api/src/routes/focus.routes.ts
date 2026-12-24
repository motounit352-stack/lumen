import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, requireCsrf, requireDatabase } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { listFocusSessions, recordFocusSession } from '../services/focus.service.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const recordSessionSchema = z.object({
  subjectName: z.string().trim().max(120).optional(),
  label: z.string().trim().max(180).optional(),
  mode: z.enum(['pomodoro', 'custom']).default('pomodoro'),
  plannedDurationSec: z.coerce.number().int().min(60).max(14400),
  actualDurationSec: z.coerce.number().int().min(60).max(14400),
  startedAt: z.string().datetime(),
  endedAt: z.string().datetime(),
  completed: z.boolean(),
});

export const focusRouter = Router();
focusRouter.use(requireDatabase, requireAuth);

focusRouter.get(
  '/sessions',
  asyncHandler(async (req, res) => {
    if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
    const data = await listFocusSessions(
      req.authUser.userId,
      Number(req.query.page) || 1,
      Number(req.query.limit) || 20,
    );
    return sendSuccess(req, res, 200, 'Focus sessions retrieved', data);
  }),
);

focusRouter.post(
  '/sessions',
  requireCsrf,
  validateRequest({ body: recordSessionSchema }),
  asyncHandler(async (req, res) => {
    if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
    const session = await recordFocusSession(req.authUser.userId, req.body);
    return sendSuccess(req, res, 201, 'Focus session recorded', { session });
  }),
);
