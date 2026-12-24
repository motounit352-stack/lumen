import type { Request, Response } from 'express';
import {
  generateAndSaveQuiz,
  getUserQuiz,
  listQuizAttempts,
  listUserQuizzes,
  submitQuizAttempt,
} from '../services/quiz.service.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import type { GenerateQuizInput, SubmitQuizInput } from '../validators/quiz.validator.js';

export async function generateQuizHandler(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const data = await generateAndSaveQuiz(
    req.authUser.userId,
    req.authUser.subscriptionTier,
    req.body as GenerateQuizInput,
  );
  return sendSuccess(req, res, 201, 'Quiz generated', data);
}

export async function listQuizzesHandler(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const data = await listUserQuizzes(
    req.authUser.userId,
    Number(req.query.page) || 1,
    Number(req.query.limit) || 20,
  );
  return sendSuccess(req, res, 200, 'Quizzes retrieved', data);
}

export async function getQuizHandler(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const data = await getUserQuiz(req.authUser.userId, String(req.params.id));
  return sendSuccess(req, res, 200, 'Quiz retrieved', data);
}

export async function submitQuizHandler(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const data = await submitQuizAttempt(
    req.authUser.userId,
    String(req.params.id),
    req.body as SubmitQuizInput,
  );
  return sendSuccess(req, res, 201, 'Quiz graded and saved', data);
}

export async function listAttemptsHandler(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const data = await listQuizAttempts(
    req.authUser.userId,
    Number(req.query.page) || 1,
    Number(req.query.limit) || 20,
  );
  return sendSuccess(req, res, 200, 'Quiz attempts retrieved', data);
}
