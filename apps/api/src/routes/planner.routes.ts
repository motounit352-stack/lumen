import { Router } from 'express';
import {
  confirmDraftHandler,
  createTaskHandler,
  deleteTaskHandler,
  generatePlanHandler,
  getPlanHandler,
  updateExamsHandler,
  updateTaskHandler,
} from '../controllers/planner.controller.js';
import { requireAuth, requireCsrf, requireDatabase } from '../middleware/auth.js';
import { aiRateLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  confirmDraftSchema,
  createTaskSchema,
  generatePlanSchema,
  taskIdParamSchema,
  updateExamsSchema,
  updateTaskSchema,
} from '../validators/planner.validator.js';

export const plannerRouter = Router();

plannerRouter.use(requireDatabase, requireAuth);

plannerRouter.get('/', asyncHandler(getPlanHandler));
plannerRouter.post('/tasks', requireCsrf, validateRequest({ body: createTaskSchema }), asyncHandler(createTaskHandler));
plannerRouter.patch(
  '/tasks/:taskId',
  requireCsrf,
  validateRequest({ params: taskIdParamSchema, body: updateTaskSchema }),
  asyncHandler(updateTaskHandler),
);
plannerRouter.delete(
  '/tasks/:taskId',
  requireCsrf,
  validateRequest({ params: taskIdParamSchema }),
  asyncHandler(deleteTaskHandler),
);
plannerRouter.put('/exams', requireCsrf, validateRequest({ body: updateExamsSchema }), asyncHandler(updateExamsHandler));
plannerRouter.post(
  '/generate',
  aiRateLimiter,
  requireCsrf,
  validateRequest({ body: generatePlanSchema }),
  asyncHandler(generatePlanHandler),
);
plannerRouter.post(
  '/confirm-draft',
  requireCsrf,
  validateRequest({ body: confirmDraftSchema }),
  asyncHandler(confirmDraftHandler),
);
