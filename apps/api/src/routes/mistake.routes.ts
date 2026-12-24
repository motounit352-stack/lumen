import { Router } from 'express';
import {
  deleteMistakeHandler,
  listMistakesHandler,
  retryMistakeHandler,
  updateMistakeHandler,
} from '../controllers/mistake.controller.js';
import { requireAuth, requireCsrf, requireDatabase } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  listMistakesQuerySchema,
  mistakeIdParamSchema,
  retryMistakeSchema,
  updateMistakeSchema,
} from '../validators/mistake.validator.js';

export const mistakeRouter = Router();

mistakeRouter.use(requireDatabase, requireAuth);

mistakeRouter.get(
  '/',
  validateRequest({ query: listMistakesQuerySchema }),
  asyncHandler(listMistakesHandler),
);
mistakeRouter.patch(
  '/:id',
  requireCsrf,
  validateRequest({ params: mistakeIdParamSchema, body: updateMistakeSchema }),
  asyncHandler(updateMistakeHandler),
);
mistakeRouter.post(
  '/:id/retry',
  requireCsrf,
  validateRequest({ params: mistakeIdParamSchema, body: retryMistakeSchema }),
  asyncHandler(retryMistakeHandler),
);
mistakeRouter.delete(
  '/:id',
  requireCsrf,
  validateRequest({ params: mistakeIdParamSchema }),
  asyncHandler(deleteMistakeHandler),
);
