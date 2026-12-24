import request from 'supertest';
import mongoose from 'mongoose';
import { describe, expect, it } from 'vitest';
import { createApp } from './app.js';
import { connectDatabase } from './database/connection.js';
import {
  AIUsageModel,
  ConversationModel,
  FlashcardModel,
  MessageModel,
  MistakeModel,
  NoteModel,
  ProgressModel,
  QuizAttemptModel,
  QuizModel,
  StudentProfileModel,
  StudyPlanModel,
  SubjectModel,
  SubscriptionPlanModel,
  UserModel,
} from './models/index.js';

const app = createApp();

describe('Lumen AI API v1 Foundation', () => {
  it('returns 503 degraded health when MongoDB is unavailable', async () => {
    const connected = await connectDatabase();
    expect(connected).toBe(false);

    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(503);
    expect(res.body.success).toBe(false);
    expect(res.body.data.status).toBe('degraded');
    expect(res.body.data.database.connected).toBe(false);
    expect(res.headers['x-request-id']).toBeDefined();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });

  it('returns 200 on /api/v1/meta without exposing secrets', async () => {
    const res = await request(app).get('/api/v1/meta');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.apiVersion).toBe('v1');
    expect(res.body.data.capabilities.authentication).toBe(false);
    expect(res.body.data.capabilities.geminiAi).toBe(false);
  });

  it('validates payloads via Zod and returns 400 on invalid input', async () => {
    const badRes = await request(app)
      .post('/api/v1/system/validate-sample')
      .send({ subject: 'P', board: 'INVALID_BOARD', question: 'Hi' });

    expect(badRes.status).toBe(400);
    expect(badRes.body.success).toBe(false);
    expect(badRes.body.error.code).toBe('VALIDATION_ERROR');

    const okRes = await request(app)
      .post('/api/v1/system/validate-sample')
      .send({
        subject: 'Physics',
        board: 'CBSE',
        language: 'hinglish',
        question: 'Why does a block slide down an inclined plane?',
      });

    expect(okRes.status).toBe(200);
    expect(okRes.body.success).toBe(true);
    expect(okRes.body.data.validated.board).toBe('CBSE');
  });

  it('handles malformed JSON cleanly without leaking stack traces', async () => {
    const res = await request(app)
      .post('/api/v1/system/validate-sample')
      .set('Content-Type', 'application/json')
      .send('{"subject": "Physics",');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_JSON');
    expect(res.body.stack).toBeUndefined();
  });

  it('returns standardized 404 for unknown routes', async () => {
    const res = await request(app).get('/api/v1/non-existent-route');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('blocks disallowed CORS origins and allows approved origin', async () => {
    const denied = await request(app)
      .get('/api/v1/meta')
      .set('Origin', 'https://evil.example.com');
    expect(denied.status).toBe(403);
    expect(denied.body.error.code).toBe('CORS_ORIGIN_DENIED');

    const allowed = await request(app)
      .get('/api/v1/meta')
      .set('Origin', 'http://localhost:5173');
    expect(allowed.status).toBe(200);
    expect(allowed.headers['access-control-allow-origin']).toBe('http://localhost:5173');
  });

  it('registers all 14 Mongoose models with valid schemas', () => {
    const userId = new mongoose.Types.ObjectId();
    const models = [
      new UserModel({ email: 'student@example.com', displayName: 'Aarav' }),
      new StudentProfileModel({ userId, educationLevel: 'senior_secondary', boardOrCurriculum: 'CBSE' }),
      new SubjectModel({ userId, name: 'Physics', coverageStatus: 'user_defined' }),
      new ConversationModel({ userId, title: 'Inclined Plane', language: 'hinglish' }),
      new MessageModel({
        conversationId: new mongoose.Types.ObjectId(),
        userId,
        role: 'user',
        content: 'Explain friction',
      }),
      new NoteModel({ userId, title: 'Friction Notes', content: 'Summary text' }),
      new FlashcardModel({ userId, setId: 'set-1', setTitle: 'Laws', front: 'F = ?', back: 'ma' }),
      new QuizModel({ userId, title: 'Mechanics Quiz' }),
      new QuizAttemptModel({
        quizId: new mongoose.Types.ObjectId(),
        userId,
        score: 4,
        maxScore: 5,
        startedAt: new Date(),
        idempotencyKey: 'attempt-1',
      }),
      new MistakeModel({
        userId,
        questionSnapshot: 'Q1',
        studentAnswer: 'A',
        correctAnswer: 'B',
        explanation: 'Because B',
      }),
      new StudyPlanModel({ userId, title: 'Pre-Board Plan' }),
      new ProgressModel({ userId, periodKey: '2026-W52' }),
      new AIUsageModel({
        userId,
        feature: 'doubt_box',
        provider: 'gemini',
        modelName: 'pending',
        status: 'success',
      }),
      new SubscriptionPlanModel({
        code: 'free',
        name: 'Free Tier',
        dailyAiRequestsLimit: 20,
        monthlyTokenLimit: 100000,
      }),
    ];

    expect(models).toHaveLength(14);
    for (const doc of models) {
      expect(doc.validateSync()).toBeUndefined();
    }
  });
});
