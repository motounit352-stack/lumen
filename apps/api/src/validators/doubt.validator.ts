import { z } from 'zod';

const objectIdRegex = /^[a-f\d]{24}$/i;

export const conversationIdParamSchema = z.object({
  id: z.string().regex(objectIdRegex, 'Invalid conversation ID'),
});

export const explanationFormatEnum = z.enum([
  'simple',
  'step_by_step',
  'detailed',
  'example_based',
  'exam_oriented',
  'revision_summary',
]);

export const languageEnum = z.enum(['english', 'hindi', 'hinglish']);

export const createConversationSchema = z.object({
  title: z.string().trim().min(1).max(180).optional(),
  subjectName: z.string().trim().max(120).optional(),
  topicName: z.string().trim().max(150).optional(),
  language: languageEnum.optional(),
  explanationFormat: explanationFormatEnum.optional(),
});

export const renameConversationSchema = z.object({
  title: z.string().trim().min(1, 'Conversation title cannot be empty').max(180),
});

export const sendDoubtMessageSchema = z.object({
  question: z
    .string()
    .trim()
    .min(2, 'Please enter at least 2 characters for your question')
    .max(2000, 'Question must be 2000 characters or fewer'),
  language: languageEnum.optional(),
  explanationFormat: explanationFormatEnum.optional(),
  subjectName: z.string().trim().max(120).optional(),
  topicName: z.string().trim().max(150).optional(),
  idempotencyKey: z.string().trim().min(8).max(100).optional(),
});

export const listConversationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export type CreateConversationInput = z.infer<typeof createConversationSchema>;
export type RenameConversationInput = z.infer<typeof renameConversationSchema>;
export type SendDoubtMessageInput = z.infer<typeof sendDoubtMessageSchema>;
