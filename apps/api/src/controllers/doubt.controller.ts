import type { Request, Response } from 'express';
import {
  createUserConversation,
  deleteUserConversation,
  getConversationWithMessages,
  getDailyUsageSummary,
  listUserConversations,
  renameUserConversation,
  sendDoubtAndGetExplanation,
} from '../services/doubt.service.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import type {
  CreateConversationInput,
  RenameConversationInput,
  SendDoubtMessageInput,
} from '../validators/doubt.validator.js';

export async function listConversations(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const data = await listUserConversations(req.authUser.userId, page, limit);
  return sendSuccess(req, res, 200, 'Conversations retrieved', data);
}

export async function createConversation(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const input = req.body as CreateConversationInput;
  const conversation = await createUserConversation(req.authUser.userId, input);
  return sendSuccess(req, res, 201, 'Conversation created', { conversation });
}

export async function getConversation(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const data = await getConversationWithMessages(req.authUser.userId, String(req.params.id));
  return sendSuccess(req, res, 200, 'Conversation retrieved', data);
}

export async function renameConversation(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const input = req.body as RenameConversationInput;
  const conversation = await renameUserConversation(req.authUser.userId, String(req.params.id), input);
  return sendSuccess(req, res, 200, 'Conversation renamed', { conversation });
}

export async function deleteConversation(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const result = await deleteUserConversation(req.authUser.userId, String(req.params.id));
  return sendSuccess(req, res, 200, 'Conversation deleted', result);
}

export async function sendMessage(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const input = req.body as SendDoubtMessageInput;
  const data = await sendDoubtAndGetExplanation(
    req.authUser.userId,
    req.authUser.subscriptionTier,
    String(req.params.id),
    input,
  );
  return sendSuccess(req, res, 201, 'Doubt explanation generated', data);
}

export async function getUsageQuota(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const usage = await getDailyUsageSummary(
    req.authUser.userId,
    req.authUser.subscriptionTier,
  );
  return sendSuccess(req, res, 200, 'AI usage summary retrieved', { usage });
}
