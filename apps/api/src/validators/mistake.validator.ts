import { z } from 'zod';

const objectIdRegex = /^[a-f\d]{24}$/i;

export const mistakeIdParamSchema = z.object({
  id: z.string().regex(objectIdRegex, 'Invalid mistake ID'),
});

export const updateMistakeSchema = z.object({
  reviewStatus: z.enum(['needs_review', 'reviewed', 'resolved']).optional(),
  personalNote: z.string().trim().max(1000).optional(),
});

export const retryMistakeSchema = z.object({
  selectedAnswer: z.string().trim().min(1, 'Please select an answer').max(500),
});

export const listMistakesQuerySchema = z.object({
  subjectName: z.string().trim().max(120).optional(),
  topicName: z.string().trim().max(150).optional(),
  reviewStatus: z.enum(['needs_review', 'reviewed', 'resolved']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export type UpdateMistakeInput = z.infer<typeof updateMistakeSchema>;
export type RetryMistakeInput = z.infer<typeof retryMistakeSchema>;
