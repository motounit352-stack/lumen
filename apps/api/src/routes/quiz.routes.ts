import { Router } from 'express';
import {
  generateQuizHandler,
  getQuizHandler,
  listAttemptsHandler,
  listQuizzesHandler,
  submitQuizHandler,
} from '../controllers/quiz.controller.js';
import { requireAuth, requireCsrf, requireDatabase } from '../middleware/auth.js';
import { aiRateLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  generateQuizSchema,
  quizIdParamSchema,
  submitQuizSchema,
} from '../validators/quiz.validator.js';

export const quizRouter = Router();

quizRouter.use(requireDatabase, requireAuth);

quizRouter.get('/', asyncHandler(listQuizzesHandler));
quizRouter.get('/attempts', asyncHandler(listAttemptsHandler));
quizRouter.post(
  '/generate',
  aiRateLimiter,
  requireCsrf,
  validateRequest({ body: generateQuizSchema }),
  asyncHandler(generateQuizHandler),
);
quizRouter.get('/:id', validateRequest({ params: quizIdParamSchema }), asyncHandler(getQuizHandler));
quizRouter.post(
  '/:id/submit',
  requireCsrf,
  validateRequest({ params: quizIdParamSchema, body: submitQuizSchema }),
  asyncHandler(submitQuizHandler),
);
