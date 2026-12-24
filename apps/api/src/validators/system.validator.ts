import { z } from 'zod';

export const sampleValidationSchema = z.object({
  subject: z.string().trim().min(2, 'Subject must be at least 2 characters').max(80),
  board: z.enum(['CBSE', 'ICSE_CISCE', 'NIOS', 'State_Board', 'University', 'Custom']),
  language: z.enum(['english', 'hindi', 'hinglish']).default('english'),
  question: z.string().trim().min(5, 'Question must be at least 5 characters').max(1000),
});

export type SampleValidationInput = z.infer<typeof sampleValidationSchema>;
