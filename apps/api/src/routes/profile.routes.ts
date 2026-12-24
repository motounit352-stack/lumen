import { Router } from 'express';
import { deleteAccount, getProfile, updateProfile } from '../controllers/profile.controller.js';
import { requireAuth, requireCsrf, requireDatabase } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { deleteAccountSchema, updateProfileSchema } from '../validators/profile.validator.js';

export const profileRouter = Router();

profileRouter.use(requireDatabase, requireAuth);

profileRouter.get('/', asyncHandler(getProfile));

profileRouter.patch(
  '/',
  requireCsrf,
  validateRequest({ body: updateProfileSchema }),
  asyncHandler(updateProfile),
);

profileRouter.post(
  '/delete-account',
  requireCsrf,
  validateRequest({ body: deleteAccountSchema }),
  asyncHandler(deleteAccount),
);
