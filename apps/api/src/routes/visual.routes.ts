import { Router } from 'express';
import { z } from 'zod';
import { getAIProvider } from '../ai/index.js';
import { requireAuth, requireCsrf, requireDatabase } from '../middleware/auth.js';
import { aiRateLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  AIUsageModel,
  GameSessionModel,
  MindMapModel,
  PhotoEssayModel,
  RootTreeModel,
  StoryModel,
} from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const idParam = z.object({ id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ID') });
const langEnum = z.enum(['english', 'hindi', 'hinglish']).default('english');

export const visualRouter = Router();
visualRouter.use(requireDatabase, requireAuth);

// --- 1. GAME STUDIO ---
visualRouter.get(
  '/games',
  asyncHandler(async (req, res) => {
    const games = await GameSessionModel.find({ userId: req.authUser!.userId }).sort({ createdAt: -1 }).limit(30);
    return sendSuccess(req, res, 200, 'Games retrieved', { games });
  }),
);

visualRouter.post(
  '/games/generate',
  aiRateLimiter,
  requireCsrf,
  validateRequest({
    body: z.object({
      topicName: z.string().trim().min(2).max(150),
      subjectName: z.string().trim().max(120).optional(),
      academicLevel: z.string().trim().max(80).optional(),
      difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
      gameType: z.enum(['quiz_challenge', 'concept_match', 'fill_blank', 'true_false']).default('quiz_challenge'),
      language: langEnum,
    }),
  }),
  asyncHandler(async (req, res) => {
    const provider = getAIProvider();
    const start = Date.now();
    const result = await provider.generateGame(req.body);
    await AIUsageModel.create({
      userId: req.authUser!.userId,
      feature: 'game_studio',
      provider: provider.providerName,
      modelName: provider.modelName,
      inputTokens: result.usage?.inputTokens,
      outputTokens: result.usage?.outputTokens,
      latencyMs: Date.now() - start,
      status: 'success',
    });
    const game = await GameSessionModel.create({
      userId: req.authUser!.userId,
      ...req.body,
      title: result.title,
      learningObjective: result.learningObjective,
      items: result.items,
    });
    return sendSuccess(req, res, 201, 'Game generated', { game });
  }),
);

visualRouter.post(
  '/games/:id/attempt',
  requireCsrf,
  validateRequest({
    params: idParam,
    body: z.object({ score: z.number().int().min(0), maxScore: z.number().int().min(1) }),
  }),
  asyncHandler(async (req, res) => {
    const game = await GameSessionModel.findOne({ _id: req.params.id, userId: req.authUser!.userId });
    if (!game) throw new ApiError(404, 'GAME_NOT_FOUND', 'Game not found');
    game.attempts.push({ score: req.body.score, maxScore: req.body.maxScore, completedAt: new Date() });
    if (req.body.score > game.bestScore) game.bestScore = req.body.score;
    await game.save();
    return sendSuccess(req, res, 200, 'Game attempt saved', { game });
  }),
);

// --- 2. STORYTELLER ---
visualRouter.get(
  '/stories',
  asyncHandler(async (req, res) => {
    const stories = await StoryModel.find({ userId: req.authUser!.userId }).sort({ createdAt: -1 }).limit(30);
    return sendSuccess(req, res, 200, 'Stories retrieved', { stories });
  }),
);

visualRouter.post(
  '/stories/generate',
  aiRateLimiter,
  requireCsrf,
  validateRequest({
    body: z.object({
      topicName: z.string().trim().min(2).max(150),
      subjectName: z.string().trim().max(120).optional(),
      academicLevel: z.string().trim().max(80).optional(),
      length: z.enum(['short', 'medium', 'long']).default('medium'),
      language: langEnum,
    }),
  }),
  asyncHandler(async (req, res) => {
    const provider = getAIProvider();
    const start = Date.now();
    const result = await provider.generateStory(req.body);
    await AIUsageModel.create({
      userId: req.authUser!.userId,
      feature: 'storyteller',
      provider: provider.providerName,
      modelName: provider.modelName,
      inputTokens: result.usage?.inputTokens,
      outputTokens: result.usage?.outputTokens,
      latencyMs: Date.now() - start,
      status: 'success',
    });
    const story = await StoryModel.create({
      userId: req.authUser!.userId,
      ...req.body,
      title: result.title,
      sections: result.sections,
      keyLearningPoints: result.keyLearningPoints,
      factualRecap: result.factualRecap,
    });
    return sendSuccess(req, res, 201, 'Story generated', { story });
  }),
);

visualRouter.patch(
  '/stories/:id',
  requireCsrf,
  validateRequest({
    params: idParam,
    body: z.object({ title: z.string().trim().min(1).max(200).optional(), factualRecap: z.string().trim().optional() }),
  }),
  asyncHandler(async (req, res) => {
    const story = await StoryModel.findOneAndUpdate(
      { _id: req.params.id, userId: req.authUser!.userId },
      { $set: req.body },
      { new: true },
    );
    if (!story) throw new ApiError(404, 'STORY_NOT_FOUND', 'Story not found');
    return sendSuccess(req, res, 200, 'Story updated', { story });
  }),
);

// --- 3. PHOTO ESSAY ---
visualRouter.get(
  '/photo-essays',
  asyncHandler(async (req, res) => {
    const essays = await PhotoEssayModel.find({ userId: req.authUser!.userId }).sort({ createdAt: -1 }).limit(30);
    return sendSuccess(req, res, 200, 'Photo essays retrieved', { essays });
  }),
);

visualRouter.post(
  '/photo-essays/generate',
  aiRateLimiter,
  requireCsrf,
  validateRequest({
    body: z.object({
      topicName: z.string().trim().min(2).max(150),
      subjectName: z.string().trim().max(120).optional(),
      language: langEnum,
    }),
  }),
  asyncHandler(async (req, res) => {
    const provider = getAIProvider();
    const start = Date.now();
    const result = await provider.generatePhotoEssay(req.body);
    await AIUsageModel.create({
      userId: req.authUser!.userId,
      feature: 'photo_essay',
      provider: provider.providerName,
      modelName: provider.modelName,
      inputTokens: result.usage?.inputTokens,
      outputTokens: result.usage?.outputTokens,
      latencyMs: Date.now() - start,
      status: 'success',
    });
    const essay = await PhotoEssayModel.create({
      userId: req.authUser!.userId,
      ...req.body,
      title: result.title,
      sections: result.sections.map((s) => ({ ...s, provenance: 'descriptive_placeholder' })),
    });
    return sendSuccess(req, res, 201, 'Photo essay generated', { essay });
  }),
);

visualRouter.patch(
  '/photo-essays/:id',
  requireCsrf,
  validateRequest({
    params: idParam,
    body: z.object({ title: z.string().trim().min(1).optional(), sections: z.array(z.any()).optional() }),
  }),
  asyncHandler(async (req, res) => {
    const essay = await PhotoEssayModel.findOneAndUpdate(
      { _id: req.params.id, userId: req.authUser!.userId },
      { $set: req.body },
      { new: true },
    );
    if (!essay) throw new ApiError(404, 'ESSAY_NOT_FOUND', 'Photo essay not found');
    return sendSuccess(req, res, 200, 'Photo essay updated', { essay });
  }),
);

// --- 4. MIND MAP ---
visualRouter.get(
  '/mind-maps',
  asyncHandler(async (req, res) => {
    const maps = await MindMapModel.find({ userId: req.authUser!.userId }).sort({ updatedAt: -1 }).limit(30);
    return sendSuccess(req, res, 200, 'Mind maps retrieved', { maps });
  }),
);

visualRouter.post(
  '/mind-maps/generate',
  aiRateLimiter,
  requireCsrf,
  validateRequest({
    body: z.object({
      topicOrSource: z.string().trim().min(2).max(10000),
      subjectName: z.string().trim().max(120).optional(),
      language: langEnum,
    }),
  }),
  asyncHandler(async (req, res) => {
    const provider = getAIProvider();
    const start = Date.now();
    const result = await provider.generateMindMap(req.body);
    await AIUsageModel.create({
      userId: req.authUser!.userId,
      feature: 'mind_map',
      provider: provider.providerName,
      modelName: provider.modelName,
      inputTokens: result.usage?.inputTokens,
      outputTokens: result.usage?.outputTokens,
      latencyMs: Date.now() - start,
      status: 'success',
    });
    const map = await MindMapModel.create({
      userId: req.authUser!.userId,
      title: result.title,
      subjectName: req.body.subjectName,
      nodes: result.nodes,
      edges: result.edges,
    });
    return sendSuccess(req, res, 201, 'Mind map generated', { map });
  }),
);

visualRouter.patch(
  '/mind-maps/:id',
  requireCsrf,
  validateRequest({
    params: idParam,
    body: z.object({ title: z.string().trim().min(1).optional(), nodes: z.array(z.any()).optional(), edges: z.array(z.any()).optional() }),
  }),
  asyncHandler(async (req, res) => {
    const map = await MindMapModel.findOneAndUpdate(
      { _id: req.params.id, userId: req.authUser!.userId },
      { $set: req.body },
      { new: true },
    );
    if (!map) throw new ApiError(404, 'MINDMAP_NOT_FOUND', 'Mind map not found');
    return sendSuccess(req, res, 200, 'Mind map updated', { map });
  }),
);

// --- 5. ROOT TREE ---
visualRouter.get(
  '/root-trees',
  asyncHandler(async (req, res) => {
    const trees = await RootTreeModel.find({ userId: req.authUser!.userId }).sort({ updatedAt: -1 }).limit(30);
    return sendSuccess(req, res, 200, 'Root trees retrieved', { trees });
  }),
);

visualRouter.post(
  '/root-trees/generate',
  aiRateLimiter,
  requireCsrf,
  validateRequest({
    body: z.object({
      mainConcept: z.string().trim().min(2).max(160),
      subjectName: z.string().trim().max(120).optional(),
      language: langEnum,
    }),
  }),
  asyncHandler(async (req, res) => {
    const provider = getAIProvider();
    const start = Date.now();
    const result = await provider.generateRootTree(req.body);
    await AIUsageModel.create({
      userId: req.authUser!.userId,
      feature: 'root_tree',
      provider: provider.providerName,
      modelName: provider.modelName,
      inputTokens: result.usage?.inputTokens,
      outputTokens: result.usage?.outputTokens,
      latencyMs: Date.now() - start,
      status: 'success',
    });
    const tree = await RootTreeModel.create({
      userId: req.authUser!.userId,
      title: result.title,
      mainConcept: req.body.mainConcept,
      subjectName: req.body.subjectName,
      nodes: result.nodes.map((n) => ({ ...n, understood: false })),
    });
    return sendSuccess(req, res, 201, 'Root tree generated', { tree });
  }),
);

visualRouter.patch(
  '/root-trees/:id',
  requireCsrf,
  validateRequest({
    params: idParam,
    body: z.object({ nodes: z.array(z.any()) }),
  }),
  asyncHandler(async (req, res) => {
    const tree = await RootTreeModel.findOneAndUpdate(
      { _id: req.params.id, userId: req.authUser!.userId },
      { $set: { nodes: req.body.nodes } },
      { new: true },
    );
    if (!tree) throw new ApiError(404, 'ROOTTREE_NOT_FOUND', 'Root tree not found');
    return sendSuccess(req, res, 200, 'Root tree updated', { tree });
  }),
);
