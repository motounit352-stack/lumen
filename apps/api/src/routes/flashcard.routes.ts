import { Router } from 'express';
import {
  addCardHandler,
  createSetHandler,
  deleteCardHandler,
  generateFlashcardsHandler,
  listDecksHandler,
  reviewCardHandler,
  updateCardHandler,
} from '../controllers/flashcard.controller.js';
import { requireAuth, requireCsrf, requireDatabase } from '../middleware/auth.js';
import { aiRateLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  addFlashcardToSetSchema,
  createFlashcardSetSchema,
  flashcardIdParamSchema,
  generateFlashcardsSchema,
  reviewFlashcardSchema,
  updateFlashcardSchema,
} from '../validators/flashcard.validator.js';

export const flashcardRouter = Router();

flashcardRouter.use(requireDatabase, requireAuth);

flashcardRouter.get('/decks', asyncHandler(listDecksHandler));
flashcardRouter.post(
  '/sets',
  requireCsrf,
  validateRequest({ body: createFlashcardSetSchema }),
  asyncHandler(createSetHandler),
);
flashcardRouter.post(
  '/cards',
  requireCsrf,
  validateRequest({ body: addFlashcardToSetSchema }),
  asyncHandler(addCardHandler),
);
flashcardRouter.post(
  '/generate',
  aiRateLimiter,
  requireCsrf,
  validateRequest({ body: generateFlashcardsSchema }),
  asyncHandler(generateFlashcardsHandler),
);
flashcardRouter.patch(
  '/cards/:id',
  requireCsrf,
  validateRequest({ params: flashcardIdParamSchema, body: updateFlashcardSchema }),
  asyncHandler(updateCardHandler),
);
flashcardRouter.delete(
  '/cards/:id',
  requireCsrf,
  validateRequest({ params: flashcardIdParamSchema }),
  asyncHandler(deleteCardHandler),
);
flashcardRouter.post(
  '/cards/:id/review',
  requireCsrf,
  validateRequest({ params: flashcardIdParamSchema, body: reviewFlashcardSchema }),
  asyncHandler(reviewCardHandler),
);
