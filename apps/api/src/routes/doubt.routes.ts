import { Router } from 'express';
import {
  createConversation,
  deleteConversation,
  getConversation,
  getUsageQuota,
  listConversations,
  renameConversation,
  sendMessage,
} from '../controllers/doubt.controller.js';
import { requireAuth, requireCsrf, requireDatabase } from '../middleware/auth.js';
import { aiRateLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  conversationIdParamSchema,
  createConversationSchema,
  listConversationsQuerySchema,
  renameConversationSchema,
  sendDoubtMessageSchema,
} from '../validators/doubt.validator.js';

export const doubtRouter = Router();

doubtRouter.use(requireDatabase, requireAuth);

doubtRouter.get('/usage', asyncHandler(getUsageQuota));

doubtRouter.get(
  '/conversations',
  validateRequest({ query: listConversationsQuerySchema }),
  asyncHandler(listConversations),
);

doubtRouter.post(
  '/conversations',
  requireCsrf,
  validateRequest({ body: createConversationSchema }),
  asyncHandler(createConversation),
);

doubtRouter.get(
  '/conversations/:id',
  validateRequest({ params: conversationIdParamSchema }),
  asyncHandler(getConversation),
);

doubtRouter.patch(
  '/conversations/:id',
  requireCsrf,
  validateRequest({ params: conversationIdParamSchema, body: renameConversationSchema }),
  asyncHandler(renameConversation),
);

doubtRouter.delete(
  '/conversations/:id',
  requireCsrf,
  validateRequest({ params: conversationIdParamSchema }),
  asyncHandler(deleteConversation),
);

doubtRouter.post(
  '/conversations/:id/messages',
  aiRateLimiter,
  requireCsrf,
  validateRequest({ params: conversationIdParamSchema, body: sendDoubtMessageSchema }),
  asyncHandler(sendMessage),
);
