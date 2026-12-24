import type { Request, Response } from 'express';
import {
  deleteMistake,
  listMistakes,
  retryMistake,
  updateMistake,
} from '../services/mistake.service.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import type { RetryMistakeInput, UpdateMistakeInput } from '../validators/mistake.validator.js';

export async function listMistakesHandler(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const reviewStatus = req.query.reviewStatus as
    | 'needs_review'
    | 'reviewed'
    | 'resolved'
    | undefined;
  const data = await listMistakes(req.authUser.userId, {
    subjectName: req.query.subjectName ? String(req.query.subjectName) : undefined,
    topicName: req.query.topicName ? String(req.query.topicName) : undefined,
    reviewStatus,
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 20,
  });
  return sendSuccess(req, res, 200, 'Mistakes retrieved', data);
}

export async function updateMistakeHandler(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const mistake = await updateMistake(
    req.authUser.userId,
    String(req.params.id),
    req.body as UpdateMistakeInput,
  );
  return sendSuccess(req, res, 200, 'Mistake updated', { mistake });
}

export async function retryMistakeHandler(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const data = await retryMistake(
    req.authUser.userId,
    String(req.params.id),
    req.body as RetryMistakeInput,
  );
  return sendSuccess(req, res, 200, 'Mistake retry evaluated', data);
}

export async function deleteMistakeHandler(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const result = await deleteMistake(req.authUser.userId, String(req.params.id));
  return sendSuccess(req, res, 200, 'Mistake removed', result);
}
