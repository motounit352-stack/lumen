import type { Request, Response } from 'express';
import {
  addFlashcardToSet,
  createFlashcardSet,
  deleteFlashcard,
  generateFlashcardDrafts,
  listFlashcardDecks,
  recordFlashcardReview,
  updateFlashcard,
} from '../services/flashcard.service.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import type {
  AddFlashcardInput,
  CreateFlashcardSetInput,
  GenerateFlashcardsInput,
  ReviewFlashcardInput,
  UpdateFlashcardInput,
} from '../validators/flashcard.validator.js';

export async function listDecksHandler(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const data = await listFlashcardDecks(req.authUser.userId);
  return sendSuccess(req, res, 200, 'Flashcard decks retrieved', data);
}

export async function createSetHandler(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const deck = await createFlashcardSet(req.authUser.userId, req.body as CreateFlashcardSetInput);
  return sendSuccess(req, res, 201, 'Flashcard deck created', { deck });
}

export async function addCardHandler(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const card = await addFlashcardToSet(req.authUser.userId, req.body as AddFlashcardInput);
  return sendSuccess(req, res, 201, 'Flashcard added', { card });
}

export async function updateCardHandler(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const card = await updateFlashcard(
    req.authUser.userId,
    String(req.params.id),
    req.body as UpdateFlashcardInput,
  );
  return sendSuccess(req, res, 200, 'Flashcard updated', { card });
}

export async function deleteCardHandler(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const result = await deleteFlashcard(req.authUser.userId, String(req.params.id));
  return sendSuccess(req, res, 200, 'Flashcard deleted', result);
}

export async function reviewCardHandler(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const { confidence } = req.body as ReviewFlashcardInput;
  const card = await recordFlashcardReview(
    req.authUser.userId,
    String(req.params.id),
    confidence,
  );
  return sendSuccess(req, res, 200, 'Flashcard review recorded', { card });
}

export async function generateFlashcardsHandler(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const data = await generateFlashcardDrafts(
    req.authUser.userId,
    req.authUser.subscriptionTier,
    req.body as GenerateFlashcardsInput,
  );
  return sendSuccess(req, res, 200, 'Flashcard drafts generated', data);
}
