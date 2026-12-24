import mongoose from 'mongoose';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GeminiProvider } from './ai/gemini.provider.js';
import { resetAIProvider, setAIProviderForTesting } from './ai/index.js';
import type { AIProvider, DoubtExplanationRequest } from './ai/types.js';
import { createApp } from './app.js';
import * as dbConn from './database/connection.js';
import {
  AIUsageModel,
  ConversationModel,
  MessageModel,
  StudentProfileModel,
  UserModel,
} from './models/index.js';
import { ApiError } from './utils/ApiError.js';
import { signAccessToken } from './utils/tokens.js';

const app = createApp();

interface FakeConv {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  title: string;
  subjectName?: string;
  topicName?: string;
  language: 'english' | 'hindi' | 'hinglish';
  explanationFormat:
    | 'simple'
    | 'step_by_step'
    | 'detailed'
    | 'example_based'
    | 'exam_oriented'
    | 'revision_summary';
  lastMessageAt: Date;
  createdAt: Date;
  save: () => Promise<void>;
}

interface FakeMsg {
  _id: mongoose.Types.ObjectId;
  conversationId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  role: 'user' | 'assistant';
  content: string;
  status: 'completed' | 'error';
  explanationFormat?: FakeConv['explanationFormat'];
  structuredBlocks?: Record<string, unknown>;
  suggestedFollowUps: string[];
  provenanceTag: 'general_ai' | 'source_grounded' | 'user_input';
  idempotencyKey?: string;
  createdAt: Date;
}

describe('Phase 4 Doubt Box & Gemini AI Engine', () => {
  const userAId = new mongoose.Types.ObjectId();
  const userBId = new mongoose.Types.ObjectId();
  const conversations: FakeConv[] = [];
  const messages: FakeMsg[] = [];
  const usages: Array<Record<string, unknown>> = [];

  function authHeadersFor(userId: mongoose.Types.ObjectId, csrf = 'test-csrf-token') {
    const accessToken = signAccessToken(String(userId), 1);
    return {
      Cookie: [`lumen_access_token=${accessToken}`, `lumen_csrf_token=${csrf}`],
      'X-CSRF-Token': csrf,
    };
  }

  beforeEach(() => {
    conversations.length = 0;
    messages.length = 0;
    usages.length = 0;
    resetAIProvider();

    vi.spyOn(dbConn, 'isDatabaseConnected').mockReturnValue(true);

    vi.spyOn(UserModel, 'findById').mockImplementation(((id: string) => {
      const match =
        String(id) === String(userAId)
          ? { _id: userAId, role: 'student', status: 'active', subscriptionTier: 'free', sessionVersion: 1 }
          : String(id) === String(userBId)
            ? { _id: userBId, role: 'student', status: 'active', subscriptionTier: 'free', sessionVersion: 1 }
            : null;
      return {
        select: () => ({
          lean: async () => match,
        }),
      } as unknown as ReturnType<typeof UserModel.findById>;
    }) as typeof UserModel.findById);

    vi.spyOn(StudentProfileModel, 'findOne').mockImplementation((async (query: { userId: unknown }) => {
      return {
        userId: query.userId,
        educationLevel: 'senior_secondary',
        boardOrCurriculum: 'CBSE',
        gradeOrCourse: 'Class 12',
        subjects: ['Physics', 'Mathematics'],
        preferredLanguage: 'hinglish',
        explanationMode: 'full_explanation',
      };
    }) as unknown as typeof StudentProfileModel.findOne);

    vi.spyOn(ConversationModel, 'create').mockImplementation((async (doc: Partial<FakeConv>) => {
      const conv: FakeConv = {
        _id: new mongoose.Types.ObjectId(),
        userId: new mongoose.Types.ObjectId(String(doc.userId)),
        title: doc.title ?? 'New Doubt',
        subjectName: doc.subjectName,
        topicName: doc.topicName,
        language: doc.language ?? 'english',
        explanationFormat: doc.explanationFormat ?? 'step_by_step',
        lastMessageAt: new Date(),
        createdAt: new Date(),
        save: async () => {},
      };
      conversations.push(conv);
      return conv;
    }) as unknown as typeof ConversationModel.create);

    vi.spyOn(ConversationModel, 'find').mockImplementation(((query: { userId: unknown }) => {
      const matched = conversations.filter((c) => String(c.userId) === String(query.userId));
      return {
        sort: () => ({
          skip: () => ({
            limit: async () => matched,
          }),
        }),
      } as unknown as ReturnType<typeof ConversationModel.find>;
    }) as typeof ConversationModel.find);

    vi.spyOn(ConversationModel, 'countDocuments').mockImplementation((async (query: { userId: unknown }) => {
      return conversations.filter((c) => String(c.userId) === String(query.userId)).length;
    }) as unknown as typeof ConversationModel.countDocuments);

    vi.spyOn(ConversationModel, 'findOne').mockImplementation((async (query: {
      _id: unknown;
      userId: unknown;
    }) => {
      return (
        conversations.find(
          (c) => String(c._id) === String(query._id) && String(c.userId) === String(query.userId),
        ) ?? null
      );
    }) as unknown as typeof ConversationModel.findOne);

    vi.spyOn(ConversationModel, 'findOneAndUpdate').mockImplementation((async (
      query: { _id: unknown; userId: unknown },
      update: { $set: Partial<FakeConv> },
    ) => {
      const conv = conversations.find(
        (c) => String(c._id) === String(query._id) && String(c.userId) === String(query.userId),
      );
      if (!conv) return null;
      Object.assign(conv, update.$set);
      return conv;
    }) as unknown as typeof ConversationModel.findOneAndUpdate);

    vi.spyOn(ConversationModel, 'findOneAndDelete').mockImplementation((async (query: {
      _id: unknown;
      userId: unknown;
    }) => {
      const idx = conversations.findIndex(
        (c) => String(c._id) === String(query._id) && String(c.userId) === String(query.userId),
      );
      if (idx === -1) return null;
      const [removed] = conversations.splice(idx, 1);
      return removed;
    }) as unknown as typeof ConversationModel.findOneAndDelete);

    vi.spyOn(MessageModel, 'create').mockImplementation((async (doc: Partial<FakeMsg>) => {
      const msg: FakeMsg = {
        _id: new mongoose.Types.ObjectId(),
        conversationId: doc.conversationId as mongoose.Types.ObjectId,
        userId: new mongoose.Types.ObjectId(String(doc.userId)),
        role: doc.role ?? 'user',
        content: doc.content ?? '',
        status: doc.status ?? 'completed',
        explanationFormat: doc.explanationFormat,
        structuredBlocks: doc.structuredBlocks,
        suggestedFollowUps: doc.suggestedFollowUps ?? [],
        provenanceTag: doc.provenanceTag ?? 'user_input',
        idempotencyKey: doc.idempotencyKey,
        createdAt: new Date(),
      };
      messages.push(msg);
      return msg;
    }) as unknown as typeof MessageModel.create);

    vi.spyOn(MessageModel, 'findOne').mockImplementation((async (query: {
      userId: unknown;
      idempotencyKey: string;
    }) => {
      return (
        messages.find(
          (m) =>
            String(m.userId) === String(query.userId) && m.idempotencyKey === query.idempotencyKey,
        ) ?? null
      );
    }) as unknown as typeof MessageModel.findOne);

    vi.spyOn(MessageModel, 'find').mockImplementation(((query: {
      conversationId: unknown;
      userId: unknown;
    }) => {
      const matched = messages.filter(
        (m) =>
          String(m.conversationId) === String(query.conversationId) &&
          String(m.userId) === String(query.userId),
      );
      return {
        sort: () => ({
          limit: async () => matched,
          then: (resolve: (val: FakeMsg[]) => void) => resolve(matched),
        }),
      } as unknown as ReturnType<typeof MessageModel.find>;
    }) as typeof MessageModel.find);

    vi.spyOn(MessageModel, 'deleteMany').mockImplementation((async (query: {
      conversationId: unknown;
      userId: unknown;
    }) => {
      for (let i = messages.length - 1; i >= 0; i--) {
        if (
          String(messages[i].conversationId) === String(query.conversationId) &&
          String(messages[i].userId) === String(query.userId)
        ) {
          messages.splice(i, 1);
        }
      }
      return { deletedCount: 1 };
    }) as unknown as typeof MessageModel.deleteMany);

    vi.spyOn(AIUsageModel, 'create').mockImplementation((async (doc: Record<string, unknown>) => {
      usages.push(doc);
      return doc;
    }) as unknown as typeof AIUsageModel.create);

    vi.spyOn(AIUsageModel, 'countDocuments').mockImplementation((async (query: {
      userId: unknown;
      status: string;
    }) => {
      return usages.filter(
        (u) => String(u.userId) === String(query.userId) && u.status === query.status,
      ).length;
    }) as unknown as typeof AIUsageModel.countDocuments);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    resetAIProvider();
  });

  it('reports unconfigured GeminiProvider when GEMINI_API_KEY is missing', async () => {
    const provider = new GeminiProvider('gemini-2.5-flash');
    expect(provider.isConfigured()).toBe(false);

    await expect(
      provider.generateDoubtExplanation({
        question: 'What is Ohm law?',
        history: [],
        studentContext: {},
        language: 'english',
        explanationFormat: 'simple',
      }),
    ).rejects.toMatchObject({
      statusCode: 503,
      code: 'AI_NOT_CONFIGURED',
    });
  });

  it('blocks unauthorized AI requests', async () => {
    const res = await request(app).get('/api/v1/doubts/conversations');
    expect(res.status).toBe(401);
  });

  it('validates conversation creation, message length, and generates mocked AI response with usage tracking', async () => {
    let capturedRequest: DoubtExplanationRequest | null = null;
    const mockProvider: AIProvider = {
      providerName: 'gemini',
      modelName: 'gemini-2.5-flash',
      isConfigured: () => true,
      async generateDoubtExplanation(input) {
        capturedRequest = input;
        return {
          content: 'Acceleration down a rough incline is a = g(sinθ - μ cosθ).',
          structuredBlocks: {
            directAnswer: 'a ≈ 3.20 m/s²',
            steps: ['Resolve mg sin(30°) = 24.5 N', 'Friction f_k = μ mg cos(30°) = 8.49 N'],
            keyPoints: ['Always draw a free-body diagram first.'],
          },
          suggestedFollowUps: ['What happens if μ > tanθ?'],
          provenanceTag: 'general_ai',
          usage: { inputTokens: 140, outputTokens: 95 },
        };
      },
    };
    setAIProviderForTesting(mockProvider);

    const headersA = authHeadersFor(userAId);
    const created = await request(app)
      .post('/api/v1/doubts/conversations')
      .set('Cookie', headersA.Cookie)
      .set('X-CSRF-Token', headersA['X-CSRF-Token'])
      .send({ subjectName: 'Physics', language: 'hinglish', explanationFormat: 'step_by_step' });

    expect(created.status).toBe(201);
    const convId = created.body.data.conversation.id as string;

    // Invalid short question rejected
    const invalidMsg = await request(app)
      .post(`/api/v1/doubts/conversations/${convId}/messages`)
      .set('Cookie', headersA.Cookie)
      .set('X-CSRF-Token', headersA['X-CSRF-Token'])
      .send({ question: 'a' });
    expect(invalidMsg.status).toBe(400);

    // Valid question generates explanation & records usage
    const validMsg = await request(app)
      .post(`/api/v1/doubts/conversations/${convId}/messages`)
      .set('Cookie', headersA.Cookie)
      .set('X-CSRF-Token', headersA['X-CSRF-Token'])
      .send({
        question: 'Find acceleration on a 30 degree rough incline with mu = 0.2',
        idempotencyKey: 'idem-key-123456',
      });

    expect(validMsg.status).toBe(201);
    expect(validMsg.body.data.assistantMessage.provenanceTag).toBe('general_ai');
    expect(validMsg.body.data.assistantMessage.structuredBlocks.directAnswer).toBe('a ≈ 3.20 m/s²');
    expect(capturedRequest).not.toBeNull();
    expect(capturedRequest!.studentContext.boardOrCurriculum).toBe('CBSE');
    expect(usages).toHaveLength(1);
    expect(usages[0].inputTokens).toBe(140);
    expect(usages[0].outputTokens).toBe(95);
    expect(usages[0].status).toBe('success');

    // Idempotent retry does not duplicate messages or AI calls
    const retryMsg = await request(app)
      .post(`/api/v1/doubts/conversations/${convId}/messages`)
      .set('Cookie', headersA.Cookie)
      .set('X-CSRF-Token', headersA['X-CSRF-Token'])
      .send({
        question: 'Find acceleration on a 30 degree rough incline with mu = 0.2',
        idempotencyKey: 'idem-key-123456',
      });
    expect(retryMsg.status).toBe(201);
    expect(retryMsg.body.data.deduplicated).toBe(true);
    expect(messages).toHaveLength(2);
  });

  it('prevents cross-user access to conversations (User B cannot access User A)', async () => {
    setAIProviderForTesting({
      providerName: 'gemini',
      modelName: 'gemini-2.5-flash',
      isConfigured: () => true,
      async generateDoubtExplanation() {
        return { content: 'ok', suggestedFollowUps: [], provenanceTag: 'general_ai' };
      },
    });

    const headersA = authHeadersFor(userAId);
    const headersB = authHeadersFor(userBId);

    const created = await request(app)
      .post('/api/v1/doubts/conversations')
      .set('Cookie', headersA.Cookie)
      .set('X-CSRF-Token', headersA['X-CSRF-Token'])
      .send({ title: 'User A Private Doubt' });

    const convId = created.body.data.conversation.id as string;

    const readB = await request(app)
      .get(`/api/v1/doubts/conversations/${convId}`)
      .set('Cookie', headersB.Cookie);
    expect(readB.status).toBe(404);

    const renameB = await request(app)
      .patch(`/api/v1/doubts/conversations/${convId}`)
      .set('Cookie', headersB.Cookie)
      .set('X-CSRF-Token', headersB['X-CSRF-Token'])
      .send({ title: 'Hacked' });
    expect(renameB.status).toBe(404);

    const deleteB = await request(app)
      .delete(`/api/v1/doubts/conversations/${convId}`)
      .set('Cookie', headersB.Cookie)
      .set('X-CSRF-Token', headersB['X-CSRF-Token']);
    expect(deleteB.status).toBe(404);
  });

  it('handles provider timeouts and rate limits gracefully and logs usage status', async () => {
    const headersA = authHeadersFor(userAId);
    const created = await request(app)
      .post('/api/v1/doubts/conversations')
      .set('Cookie', headersA.Cookie)
      .set('X-CSRF-Token', headersA['X-CSRF-Token'])
      .send({ title: 'Error Handling Test' });
    const convId = created.body.data.conversation.id as string;

    // Timeout simulation
    setAIProviderForTesting({
      providerName: 'gemini',
      modelName: 'gemini-2.5-flash',
      isConfigured: () => true,
      async generateDoubtExplanation() {
        throw new ApiError(504, 'AI_TIMEOUT', 'The AI tutor took too long to respond.');
      },
    });

    const timeoutRes = await request(app)
      .post(`/api/v1/doubts/conversations/${convId}/messages`)
      .set('Cookie', headersA.Cookie)
      .set('X-CSRF-Token', headersA['X-CSRF-Token'])
      .send({ question: 'Explain Gauss law' });

    expect(timeoutRes.status).toBe(504);
    expect(timeoutRes.body.error.code).toBe('AI_TIMEOUT');
    expect(usages[0].status).toBe('timeout');

    // Rate limit simulation
    setAIProviderForTesting({
      providerName: 'gemini',
      modelName: 'gemini-2.5-flash',
      isConfigured: () => true,
      async generateDoubtExplanation() {
        throw new ApiError(429, 'AI_RATE_LIMITED', 'AI tutor capacity is temporarily busy.');
      },
    });

    const rateRes = await request(app)
      .post(`/api/v1/doubts/conversations/${convId}/messages`)
      .set('Cookie', headersA.Cookie)
      .set('X-CSRF-Token', headersA['X-CSRF-Token'])
      .send({ question: 'Explain Ampere law' });

    expect(rateRes.status).toBe(429);
    expect(rateRes.body.error.code).toBe('AI_RATE_LIMITED');
    expect(usages[1].status).toBe('rate_limited');
  });
});
