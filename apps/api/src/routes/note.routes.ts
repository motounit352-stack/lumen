import { Router } from 'express';
import {
  createNoteHandler,
  deleteNoteHandler,
  generateNoteHandler,
  getNoteHandler,
  listNotesHandler,
  updateNoteHandler,
} from '../controllers/note.controller.js';
import { requireAuth, requireCsrf, requireDatabase } from '../middleware/auth.js';
import { aiRateLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  createNoteSchema,
  generateNoteSchema,
  listNotesQuerySchema,
  noteIdParamSchema,
  updateNoteSchema,
} from '../validators/note.validator.js';

export const noteRouter = Router();

noteRouter.use(requireDatabase, requireAuth);

noteRouter.get('/', validateRequest({ query: listNotesQuerySchema }), asyncHandler(listNotesHandler));
noteRouter.post('/', requireCsrf, validateRequest({ body: createNoteSchema }), asyncHandler(createNoteHandler));
noteRouter.post(
  '/generate',
  aiRateLimiter,
  requireCsrf,
  validateRequest({ body: generateNoteSchema }),
  asyncHandler(generateNoteHandler),
);
noteRouter.get('/:id', validateRequest({ params: noteIdParamSchema }), asyncHandler(getNoteHandler));
noteRouter.patch(
  '/:id',
  requireCsrf,
  validateRequest({ params: noteIdParamSchema, body: updateNoteSchema }),
  asyncHandler(updateNoteHandler),
);
noteRouter.delete(
  '/:id',
  requireCsrf,
  validateRequest({ params: noteIdParamSchema }),
  asyncHandler(deleteNoteHandler),
);
