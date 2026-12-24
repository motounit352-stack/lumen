import { z } from 'zod';

const objectIdRegex = /^[a-f\d]{24}$/i;

export const quizIdParamSchema = z.object({
  id: z.string().regex(objectIdRegex, 'Invalid quiz ID'),
});

export const generateQuizSchema = z.object({
  topicOrSource: z.string().trim().min(2).max(12000).optional(),
  noteId: z.string().regex(objectIdRegex).optional(),
  subjectName: z.string().trim().max(120).optional(),
  topicName: z.string().trim().max(150).optional(),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
  questionCount: z.coerce.number().int().min(1).max(20).default(5),
  language: z.enum(['english', 'hindi', 'hinglish']).optional(),
  timeLimitMinutes: z.coerce.number().int().min(1).max(180).optional(),
});

export const submitQuizSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string().regex(objectIdRegex, 'Invalid question ID'),
        selectedAnswer: z.string().trim().min(1).max(500),
      }),
    )
    .min(1, 'Select at least one answer before submitting'),
  startedAt: z.string().datetime().optional(),
  durationSeconds: z.coerce.number().int().min(0).max(10800).optional(),
  idempotencyKey: z.string().trim().min(8).max(100),
});

export type GenerateQuizInput = z.infer<typeof generateQuizSchema>;
export type SubmitQuizInput = z.infer<typeof submitQuizSchema>;
