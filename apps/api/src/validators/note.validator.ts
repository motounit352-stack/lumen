import { z } from 'zod';

const objectIdRegex = /^[a-f\d]{24}$/i;

export const noteIdParamSchema = z.object({
  id: z.string().regex(objectIdRegex, 'Invalid note ID'),
});

export const createNoteSchema = z.object({
  title: z.string().trim().min(1, 'Note title is required').max(200),
  content: z.string().trim().min(1, 'Note content is required').max(50000),
  subjectName: z.string().trim().max(120).optional(),
  topicName: z.string().trim().max(150).optional(),
  folder: z.string().trim().max(100).optional(),
  tags: z.array(z.string().trim().min(1).max(40)).max(15).optional(),
  pinned: z.boolean().optional(),
  favourite: z.boolean().optional(),
  sourceType: z.enum(['manual', 'doubt_box', 'summary', 'ai_generated']).optional(),
  sourceReferenceId: z.string().regex(objectIdRegex).optional(),
});

export const updateNoteSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  content: z.string().trim().min(1).max(50000).optional(),
  subjectName: z.string().trim().max(120).optional(),
  topicName: z.string().trim().max(150).optional(),
  folder: z.string().trim().max(100).optional(),
  tags: z.array(z.string().trim().min(1).max(40)).max(15).optional(),
  pinned: z.boolean().optional(),
  favourite: z.boolean().optional(),
  archived: z.boolean().optional(),
});

export const generateNoteSchema = z.object({
  sourceText: z.string().trim().min(2, 'Provide a topic, question, or explanation').max(10000),
  format: z
    .enum([
      'short_notes',
      'detailed_notes',
      'exam_revision',
      'important_points',
      'definitions_terms',
      'formula_summary',
    ])
    .default('short_notes'),
  language: z.enum(['english', 'hindi', 'hinglish']).optional(),
  subjectName: z.string().trim().max(120).optional(),
  topicName: z.string().trim().max(150).optional(),
});

export const listNotesQuerySchema = z.object({
  search: z.string().trim().max(120).optional(),
  subjectName: z.string().trim().max(120).optional(),
  topicName: z.string().trim().max(150).optional(),
  archived: z.enum(['true', 'false']).optional(),
  favourite: z.enum(['true', 'false']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export type CreateNoteInput = z.infer<typeof createNoteSchema>;
export type UpdateNoteInput = z.infer<typeof updateNoteSchema>;
export type GenerateNoteInput = z.infer<typeof generateNoteSchema>;
