import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  MONGODB_URI: z.string().trim().optional().default(''),
  CORS_ORIGINS: z.string().trim().default('http://localhost:5173'),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(15 * 60 * 1000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(100),
  AUTH_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(15),
  AI_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(30),
  AI_DAILY_FREE_LIMIT: z.coerce.number().int().positive().default(25),
  AI_DAILY_PREMIUM_LIMIT: z.coerce.number().int().positive().default(200),
  JWT_ACCESS_SECRET: z
    .string()
    .trim()
    .min(16)
    .default('dev-only-access-secret-change-in-production'),
  JWT_REFRESH_SECRET: z
    .string()
    .trim()
    .min(16)
    .default('dev-only-refresh-secret-change-in-production'),
  ACCESS_TOKEN_TTL: z.string().trim().default('15m'),
  REFRESH_TOKEN_TTL: z.string().trim().default('7d'),

  // Server-side Gemini configuration (never exposed to frontend)
  GEMINI_API_KEY: z.string().trim().optional().default(''),
  GEMINI_MODEL: z.string().trim().default('gemini-2.5-flash'),
  GEMINI_TIMEOUT_MS: z.coerce.number().int().positive().default(25000),
  GEMINI_TEMPERATURE: z.coerce.number().min(0).max(2).default(0.35),
  GEMINI_MAX_OUTPUT_TOKENS: z.coerce.number().int().positive().default(2048),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

if (
  parsed.data.NODE_ENV === 'production' &&
  (parsed.data.JWT_ACCESS_SECRET.startsWith('dev-only-') ||
    parsed.data.JWT_REFRESH_SECRET.startsWith('dev-only-'))
) {
  console.error('Production requires explicit JWT_ACCESS_SECRET and JWT_REFRESH_SECRET.');
  process.exit(1);
}

export const env = {
  ...parsed.data,
  corsOriginList: parsed.data.CORS_ORIGINS.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
};
