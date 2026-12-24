import { z } from 'zod';

const objectIdRegex = /^[a-f\d]{24}$/i;

export const flashcardIdParamSchema = z.object({
  id: z.string().regex(objectIdRegex, 'Invalid flashcard ID'),
});

export const createFlashcardSetSchema = z.object({
  setTitle: z.string().trim().min(1, 'Deck title is required').max(180),
  subjectName: z.string().trim().max(120).optional(),
  topicName: z.string().trim().max(150).optional(),
  sourceNoteId: z.string().regex(objectIdRegex).optional(),
  cards: z
    .array(
      z.object({
        front: z.string().trim().min(1).max(1000),
        back: z.string().trim().min(1).max(2000),
      }),
    )
    .min(1, 'Add at least one flashcard')
    .max(50),
});

export const addFlashcardToSetSchema = z.object({
  setId: z.string().trim().min(1).max(100),
  setTitle: z.string().trim().min(1).max(180),
  subjectName: z.string().trim().max(120).optional(),
  topicName: z.string().trim().max(150).optional(),
  front: z.string().trim().min(1).max(1000),
  back: z.string().trim().min(1).max(2000),
});

export const updateFlashcardSchema = z.object({
  front: z.string().trim().min(1).max(1000).optional(),
  back: z.string().trim().min(1).max(2000).optional(),
  subjectName: z.string().trim().max(120).optional(),
  topicName: z.string().trim().max(150).optional(),
});

export const reviewFlashcardSchema = z.object({
  confidence: z.enum(['again', 'hard', 'good', 'easy']),
});

export const generateFlashcardsSchema = z.object({
  sourceText: z.string().trim().min(2).max(12000).optional(),
  noteId: z.string().regex(objectIdRegex).optional(),
  count: z.coerce.number().int().min(1).max(20).default(6),
  language: z.enum(['english', 'hindi', 'hinglish']).optional(),
  subjectName: z.string().trim().max(120).optional(),
  topicName: z.string().trim().max(150).optional(),
});

export type CreateFlashcardSetInput = z.infer<typeof createFlashcardSetSchema>;
export type AddFlashcardInput = z.infer<typeof addFlashcardToSetSchema>;
export type UpdateFlashcardInput = z.infer<typeof updateFlashcardSchema>;
export type ReviewFlashcardInput = z.infer<typeof reviewFlashcardSchema>;
export type GenerateFlashcardsInput = z.infer<typeof generateFlashcardsSchema>;
