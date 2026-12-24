import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, requireCsrf, requireDatabase } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  createRevisionItem,
  getRevisionCenterQueue,
  markRevisionComplete,
  rescheduleRevisionItem,
} from '../services/revision.service.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const idParamSchema = z.object({ id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid revision ID') });
const createItemSchema = z.object({
  title: z.string().trim().min(1).max(200),
  subjectName: z.string().trim().max(120).optional(),
  topicName: z.string().trim().max(150).optional(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  sourceType: z.enum(['manual_topic', 'flashcard', 'mistake', 'quiz_topic']).optional(),
  sourceId: z.string().trim().max(100).optional(),
});
const rescheduleSchema = z.object({
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const revisionRouter = Router();
revisionRouter.use(requireDatabase, requireAuth);

revisionRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
    const data = await getRevisionCenterQueue(
      req.authUser.userId,
      req.query.subjectName ? String(req.query.subjectName) : undefined,
    );
    return sendSuccess(req, res, 200, 'Revision queue retrieved', data);
  }),
);

revisionRouter.post(
  '/items',
  requireCsrf,
  validateRequest({ body: createItemSchema }),
  asyncHandler(async (req, res) => {
    if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
    const item = await createRevisionItem(req.authUser.userId, req.body);
    return sendSuccess(req, res, 201, 'Revision item scheduled', { item });
  }),
);

revisionRouter.post(
  '/items/:id/complete',
  requireCsrf,
  validateRequest({ params: idParamSchema }),
  asyncHandler(async (req, res) => {
    if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
    const item = await markRevisionComplete(req.authUser.userId, String(req.params.id));
    return sendSuccess(req, res, 200, 'Marked as revised', { item });
  }),
);

revisionRouter.patch(
  '/items/:id/reschedule',
  requireCsrf,
  validateRequest({ params: idParamSchema, body: rescheduleSchema }),
  asyncHandler(async (req, res) => {
    if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
    const item = await rescheduleRevisionItem(
      req.authUser.userId,
      String(req.params.id),
      req.body.dueDate,
    );
    return sendSuccess(req, res, 200, 'Revision rescheduled', { item });
  }),
);
