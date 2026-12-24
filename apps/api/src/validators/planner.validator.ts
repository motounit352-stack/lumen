import { z } from 'zod';

const objectIdRegex = /^[a-f\d]{24}$/i;
const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;
const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

export const taskIdParamSchema = z.object({
  taskId: z.string().regex(objectIdRegex, 'Invalid task ID'),
});

export const createTaskSchema = z.object({
  title: z.string().trim().min(1, 'Task title is required').max(200),
  subjectName: z.string().trim().max(120).optional(),
  topicName: z.string().trim().max(150).optional(),
  scheduledDate: z.string().regex(isoDateRegex, 'Use YYYY-MM-DD date format'),
  startTime: z.string().regex(timeRegex, 'Use HH:mm 24-hour format').optional(),
  endTime: z.string().regex(timeRegex, 'Use HH:mm 24-hour format').optional(),
  durationMin: z.coerce.number().int().min(5).max(600).default(45),
  priority: z.enum(['high', 'medium', 'normal']).default('normal'),
});

export const updateTaskSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  subjectName: z.string().trim().max(120).optional(),
  topicName: z.string().trim().max(150).optional(),
  scheduledDate: z.string().regex(isoDateRegex, 'Use YYYY-MM-DD date format').optional(),
  startTime: z.string().regex(timeRegex).optional(),
  endTime: z.string().regex(timeRegex).optional(),
  durationMin: z.coerce.number().int().min(5).max(600).optional(),
  priority: z.enum(['high', 'medium', 'normal']).optional(),
  status: z.enum(['pending', 'completed', 'overdue']).optional(),
});

export const updateExamsSchema = z.object({
  dailyAvailableMinutes: z.coerce.number().int().min(15).max(960).optional(),
  preferredStudyDays: z
    .array(z.enum(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']))
    .min(1)
    .max(7)
    .optional(),
  examDates: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(120),
        date: z.string().regex(isoDateRegex, 'Use YYYY-MM-DD date format'),
      }),
    )
    .max(20)
    .optional(),
});

export const generatePlanSchema = z.object({
  subjects: z.array(z.string().trim().min(1).max(100)).min(1).max(15),
  topicsToComplete: z.array(z.string().trim().min(1).max(150)).max(30).default([]),
  dailyAvailableMinutes: z.coerce.number().int().min(15).max(600).default(120),
  preferredStudyDays: z
    .array(z.enum(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']))
    .min(1)
    .max(7)
    .default(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']),
  startDateIso: z.string().regex(isoDateRegex).optional(),
});

export const confirmDraftSchema = z.object({
  tasks: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(200),
        subjectName: z.string().trim().max(120).optional(),
        topicName: z.string().trim().max(150).optional(),
        scheduledDate: z.string().regex(isoDateRegex),
        startTime: z.string().regex(timeRegex).optional(),
        endTime: z.string().regex(timeRegex).optional(),
        durationMin: z.coerce.number().int().min(5).max(600),
        priority: z.enum(['high', 'medium', 'normal']),
      }),
    )
    .min(1)
    .max(50),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type UpdateExamsInput = z.infer<typeof updateExamsSchema>;
export type GeneratePlanInput = z.infer<typeof generatePlanSchema>;
export type ConfirmDraftInput = z.infer<typeof confirmDraftSchema>;
