import type { Request, Response } from 'express';
import {
  getStudentProfile,
  requestAccountDeletion,
  updateStudentProfile,
} from '../services/profile.service.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { clearAuthCookies } from '../utils/tokens.js';
import type { UpdateProfileInput } from '../validators/profile.validator.js';

export async function getProfile(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) {
    throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  }
  const data = await getStudentProfile(req.authUser.userId);
  return sendSuccess(req, res, 200, 'Student profile retrieved', data);
}

export async function updateProfile(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) {
    throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  }
  const input = req.body as UpdateProfileInput;
  const data = await updateStudentProfile(req.authUser.userId, input);
  return sendSuccess(req, res, 200, 'Student profile updated', data);
}

export async function deleteAccount(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) {
    throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  }
  await requestAccountDeletion(req.authUser.userId);
  clearAuthCookies(res);
  return sendSuccess(req, res, 200, 'Account deletion request recorded and signed out', {
    deleted: true,
  });
}
