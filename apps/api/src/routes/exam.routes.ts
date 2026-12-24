import { Router } from 'express';
import { z } from 'zod';
import { getAIProvider } from '../ai/index.js';
import { requireAuth, requireCsrf, requireDatabase } from '../middleware/auth.js';
import { aiRateLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { AIUsageModel, PastPaperModel } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const idParam = z.object({ id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ID') });
const langEnum = z.enum(['english', 'hindi', 'hinglish']).default('english');

export const examRouter = Router();
examRouter.use(requireDatabase, requireAuth);

// 1. Answer Checker
examRouter.post(
  '/answer-checker',
  aiRateLimiter,
  requireCsrf,
  validateRequest({
    body: z.object({
      question: z.string().trim().min(3).max(2000),
      studentAnswer: z.string().trim().min(3).max(10000),
      subjectName: z.string().trim().max(120).optional(),
      topicName: z.string().trim().max(150).optional(),
      maxMarks: z.coerce.number().int().min(1).max(100).optional(),
      language: langEnum,
    }),
  }),
  asyncHandler(async (req, res) => {
    const provider = getAIProvider();
    const start = Date.now();
    const evaluation = await provider.evaluateAnswer(req.body);
    await AIUsageModel.create({
      userId: req.authUser!.userId,
      feature: 'answer_checker',
      provider: provider.providerName,
      modelName: provider.modelName,
      inputTokens: evaluation.usage?.inputTokens,
      outputTokens: evaluation.usage?.outputTokens,
      latencyMs: Date.now() - start,
      status: 'success',
    });
    return sendSuccess(req, res, 200, 'Answer evaluated', { evaluation });
  }),
);

// 2. Compare & Glossary
examRouter.post(
  '/compare-glossary',
  aiRateLimiter,
  requireCsrf,
  validateRequest({
    body: z.object({
      mode: z.enum(['compare', 'glossary']),
      conceptA: z.string().trim().min(2).max(200),
      conceptB: z.string().trim().max(200).optional(),
      subjectName: z.string().trim().max(120).optional(),
      language: langEnum,
    }),
  }),
  asyncHandler(async (req, res) => {
    const provider = getAIProvider();
    const start = Date.now();
    const result = await provider.compareAndGlossary(req.body);
    await AIUsageModel.create({
      userId: req.authUser!.userId,
      feature: 'compare_glossary',
      provider: provider.providerName,
      modelName: provider.modelName,
      inputTokens: result.usage?.inputTokens,
      outputTokens: result.usage?.outputTokens,
      latencyMs: Date.now() - start,
      status: 'success',
    });
    return sendSuccess(req, res, 200, 'Generated comparison/glossary', { result });
  }),
);

// 3. Previous Year Papers (User-uploaded, rights-attested; never fabricated)
examRouter.get(
  '/past-papers',
  asyncHandler(async (req, res) => {
    const query: Record<string, unknown> = { userId: req.authUser!.userId };
    if (req.query.boardOrCurriculum) query.boardOrCurriculum = String(req.query.boardOrCurriculum);
    if (req.query.subjectName) query.subjectName = String(req.query.subjectName);
    if (req.query.year) query.year = Number(req.query.year);
    const papers = await PastPaperModel.find(query).sort({ year: -1, createdAt: -1 }).limit(30);
    return sendSuccess(req, res, 200, 'Past papers retrieved', { papers });
  }),
);

examRouter.post(
  '/past-papers',
  requireCsrf,
  validateRequest({
    body: z.object({
      title: z.string().trim().min(2).max(200),
      boardOrCurriculum: z.string().trim().min(2).max(100),
      classOrCourse: z.string().trim().min(1).max(100),
      subjectName: z.string().trim().min(2).max(120),
      year: z.coerce.number().int().min(1990).max(2100),
      questionsText: z.string().trim().min(10).max(30000),
      rightsAttested: z.literal(true),
    }),
  }),
  asyncHandler(async (req, res) => {
    const paper = await PastPaperModel.create({
      userId: req.authUser!.userId,
      ...req.body,
    });
    return sendSuccess(req, res, 201, 'Past paper saved', { paper });
  }),
);

examRouter.patch(
  '/past-papers/:id',
  requireCsrf,
  validateRequest({
    params: idParam,
    body: z.object({ studentSolutions: z.string().max(30000) }),
  }),
  asyncHandler(async (req, res) => {
    const paper = await PastPaperModel.findOneAndUpdate(
      { _id: req.params.id, userId: req.authUser!.userId },
      { $set: { studentSolutions: req.body.studentSolutions } },
      { new: true },
    );
    if (!paper) throw new ApiError(404, 'PAPER_NOT_FOUND', 'Past paper not found');
    return sendSuccess(req, res, 200, 'Solutions saved', { paper });
  }),
);
