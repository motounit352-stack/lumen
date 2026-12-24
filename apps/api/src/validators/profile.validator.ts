import { z } from 'zod';

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100).optional(),
  avatarUrl: z
    .string()
    .trim()
    .max(500)
    .refine(
      (val) => val === '' || val.startsWith('https://') || val.startsWith('http://'),
      'Avatar URL must start with http:// or https://',
    )
    .optional(),
  educationLevel: z.enum(['school', 'senior_secondary', 'university', 'independent']).optional(),
  boardOrCurriculum: z
    .enum(['CBSE', 'ICSE_CISCE', 'NIOS', 'State_Board', 'University', 'Custom'])
    .optional(),
  boardLabel: z.string().trim().max(120).optional(),
  gradeOrCourse: z.string().trim().max(120).optional(),
  semester: z.string().trim().max(60).optional(),
  institutionName: z.string().trim().max(160).optional(),
  subjects: z.array(z.string().trim().min(1).max(80)).max(20).optional(),
  preferredLanguage: z.enum(['english', 'hindi', 'hinglish']).optional(),
  explanationMode: z.enum(['guided_hint', 'full_explanation']).optional(),
  learningGoals: z.string().trim().max(500).optional(),
  studyPreferences: z
    .object({
      dailyGoalMinutes: z.number().int().min(15).max(720).optional(),
      preferredStudyTime: z
        .enum(['morning', 'afternoon', 'evening', 'night', 'flexible'])
        .optional(),
      remindersEnabled: z.boolean().optional(),
    })
    .optional(),
  onboardingCompleted: z.boolean().optional(),
});

export const deleteAccountSchema = z.object({
  confirmationText: z.literal('DELETE', {
    errorMap: () => ({ message: 'Type DELETE to confirm account deletion' }),
  }),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type DeleteAccountInput = z.infer<typeof deleteAccountSchema>;
