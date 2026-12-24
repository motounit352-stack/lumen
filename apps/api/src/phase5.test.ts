import mongoose from 'mongoose';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { validateGeneratedMCQs } from './ai/gemini.provider.js';
import { resetAIProvider, setAIProviderForTesting } from './ai/index.js';
import type { AIProvider } from './ai/types.js';
import { createApp } from './app.js';
import * as dbConn from './database/connection.js';
import {
  AIUsageModel,
  FlashcardModel,
  MistakeModel,
  NoteModel,
  QuizAttemptModel,
  QuizModel,
  StudentProfileModel,
  UserModel,
} from './models/index.js';
import { computeNextReview } from './services/flashcard.service.js';
import { signAccessToken } from './utils/tokens.js';

const app = createApp();

function authHeadersFor(userId: mongoose.Types.ObjectId, csrf = 'csrf-token-5') {
  const accessToken = signAccessToken(String(userId), 1);
  return {
    Cookie: [`lumen_access_token=${accessToken}`, `lumen_csrf_token=${csrf}`],
    'X-CSRF-Token': csrf,
  };
}

describe('Phase 5: Smart Notes, Flashcards, Quiz & Mistake Bank', () => {
  const userAId = new mongoose.Types.ObjectId();
  const userBId = new mongoose.Types.ObjectId();

  const notes: Array<Record<string, unknown>> = [];
  const flashcards: Array<Record<string, unknown>> = [];
  const quizzes: Array<Record<string, unknown>> = [];
  const attempts: Array<Record<string, unknown>> = [];
  const mistakes: Array<Record<string, unknown>> = [];
  const usages: Array<Record<string, unknown>> = [];

  const mockAIProvider: AIProvider = {
    providerName: 'gemini',
    modelName: 'gemini-2.5-flash',
    isConfigured: () => true,
    async generateDoubtExplanation() {
      return { content: 'ok', suggestedFollowUps: [], provenanceTag: 'general_ai' };
    },
    async generateStudyNote(input) {
      return {
        title: `Summary: ${input.topicName ?? 'Topic'}`,
        content: `Structured notes for ${input.sourceText}`,
        tags: ['revision', 'key-points'],
        usage: { inputTokens: 80, outputTokens: 120 },
      };
    },
    async generateFlashcards() {
      return {
        setTitle: 'Electrostatics Deck',
        cards: [
          { front: 'Unit of Electric Flux?', back: 'N·m²/C' },
          { front: 'Gauss Law states?', back: 'Φ = q_enclosed / ε₀' },
        ],
        usage: { inputTokens: 60, outputTokens: 70 },
      };
    },
    async generateQuizMCQs() {
      return {
        title: 'Electrostatics Practice Quiz',
        questions: [
          {
            prompt: 'What is the SI unit of electric charge?',
            options: ['Coulomb', 'Volt', 'Ohm', 'Tesla'],
            correctAnswer: 'Coulomb',
            explanation: 'Charge is measured in Coulombs (C).',
          },
          {
            prompt: 'Which law relates flux to enclosed charge?',
            options: ['Gauss Law', 'Ohm Law', 'Faraday Law', 'Lenz Law'],
            correctAnswer: 'Gauss Law',
            explanation: 'Gauss Law relates total electric flux to enclosed charge.',
          },
        ],
        usage: { inputTokens: 100, outputTokens: 140 },
      };
    },
  };

  beforeEach(() => {
    notes.length = 0;
    flashcards.length = 0;
    quizzes.length = 0;
    attempts.length = 0;
    mistakes.length = 0;
    usages.length = 0;
    setAIProviderForTesting(mockAIProvider);

    vi.spyOn(dbConn, 'isDatabaseConnected').mockReturnValue(true);

    vi.spyOn(UserModel, 'findById').mockImplementation(((id: string) => {
      const match =
        String(id) === String(userAId)
          ? { _id: userAId, role: 'student', status: 'active', subscriptionTier: 'free', sessionVersion: 1 }
          : String(id) === String(userBId)
            ? { _id: userBId, role: 'student', status: 'active', subscriptionTier: 'free', sessionVersion: 1 }
            : null;
      return { select: () => ({ lean: async () => match }) } as unknown as ReturnType<typeof UserModel.findById>;
    }) as typeof UserModel.findById);

    vi.spyOn(StudentProfileModel, 'findOne').mockImplementation((async () => ({
      educationLevel: 'senior_secondary',
      boardOrCurriculum: 'CBSE',
      preferredLanguage: 'english',
      subjects: ['Physics'],
    })) as unknown as typeof StudentProfileModel.findOne);

    vi.spyOn(AIUsageModel, 'create').mockImplementation((async (doc: Record<string, unknown>) => {
      usages.push(doc);
      return doc;
    }) as unknown as typeof AIUsageModel.create);

    vi.spyOn(AIUsageModel, 'countDocuments').mockImplementation((async () => 0) as unknown as typeof AIUsageModel.countDocuments);

    // NoteModel mocks
    vi.spyOn(NoteModel, 'create').mockImplementation((async (doc: Record<string, unknown>) => {
      const rec = {
        _id: new mongoose.Types.ObjectId(),
        ...doc,
        pinned: Boolean(doc.pinned),
        favourite: Boolean(doc.favourite),
        archived: Boolean(doc.archived),
        tags: doc.tags ?? [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      notes.push(rec);
      return rec;
    }) as unknown as typeof NoteModel.create);

    vi.spyOn(NoteModel, 'find').mockImplementation(((query: { userId: unknown }) => {
      const matched = notes.filter((n) => String(n.userId) === String(query.userId));
      return {
        sort: () => ({ skip: () => ({ limit: async () => matched }) }),
      } as unknown as ReturnType<typeof NoteModel.find>;
    }) as typeof NoteModel.find);

    vi.spyOn(NoteModel, 'countDocuments').mockImplementation((async (query: { userId: unknown }) => {
      return notes.filter((n) => String(n.userId) === String(query.userId)).length;
    }) as unknown as typeof NoteModel.countDocuments);

    vi.spyOn(NoteModel, 'findOne').mockImplementation((async (query: { _id: unknown; userId: unknown }) => {
      return notes.find((n) => String(n._id) === String(query._id) && String(n.userId) === String(query.userId)) ?? null;
    }) as unknown as typeof NoteModel.findOne);

    vi.spyOn(NoteModel, 'findOneAndUpdate').mockImplementation((async (
      query: { _id: unknown; userId: unknown },
      update: { $set: Record<string, unknown> },
    ) => {
      const found = notes.find((n) => String(n._id) === String(query._id) && String(n.userId) === String(query.userId));
      if (!found) return null;
      Object.assign(found, update.$set, { updatedAt: new Date() });
      return found;
    }) as unknown as typeof NoteModel.findOneAndUpdate);

    vi.spyOn(NoteModel, 'findOneAndDelete').mockImplementation((async (query: { _id: unknown; userId: unknown }) => {
      const idx = notes.findIndex((n) => String(n._id) === String(query._id) && String(n.userId) === String(query.userId));
      if (idx === -1) return null;
      return notes.splice(idx, 1)[0];
    }) as unknown as typeof NoteModel.findOneAndDelete);

    // FlashcardModel mocks
    vi.spyOn(FlashcardModel, 'insertMany').mockImplementation((async (docs: Array<Record<string, unknown>>) => {
      const inserted = docs.map((d) => ({
        _id: new mongoose.Types.ObjectId(),
        ...d,
        createdAt: new Date(),
      }));
      flashcards.push(...inserted);
      return inserted;
    }) as unknown as typeof FlashcardModel.insertMany);

    vi.spyOn(FlashcardModel, 'find').mockImplementation(((query: { userId: unknown }) => {
      const matched = flashcards.filter((f) => String(f.userId) === String(query.userId));
      return { sort: async () => matched } as unknown as ReturnType<typeof FlashcardModel.find>;
    }) as typeof FlashcardModel.find);

    vi.spyOn(FlashcardModel, 'findOne').mockImplementation((async (query: { _id: unknown; userId: unknown }) => {
      const found = flashcards.find(
        (f) => String(f._id) === String(query._id) && String(f.userId) === String(query.userId),
      );
      if (!found) return null;
      return { ...found, save: async () => Object.assign(found, {}) };
    }) as unknown as typeof FlashcardModel.findOne);

    // QuizModel & QuizAttemptModel mocks
    vi.spyOn(QuizModel, 'create').mockImplementation((async (doc: Record<string, unknown>) => {
      const questions = ((doc.questions as Array<Record<string, unknown>>) ?? []).map((q) => ({
        _id: new mongoose.Types.ObjectId(),
        ...q,
      }));
      const quiz = {
        _id: new mongoose.Types.ObjectId(),
        ...doc,
        questions,
        createdAt: new Date(),
      };
      quizzes.push(quiz);
      return quiz;
    }) as unknown as typeof QuizModel.create);

    vi.spyOn(QuizModel, 'findOne').mockImplementation((async (query: { _id: unknown; userId: unknown }) => {
      return quizzes.find((q) => String(q._id) === String(query._id) && String(q.userId) === String(query.userId)) ?? null;
    }) as unknown as typeof QuizModel.findOne);

    vi.spyOn(QuizAttemptModel, 'findOne').mockImplementation((async (query: {
      userId: unknown;
      idempotencyKey: string;
    }) => {
      return (
        attempts.find(
          (a) => String(a.userId) === String(query.userId) && a.idempotencyKey === query.idempotencyKey,
        ) ?? null
      );
    }) as unknown as typeof QuizAttemptModel.findOne);

    vi.spyOn(QuizAttemptModel, 'create').mockImplementation((async (doc: Record<string, unknown>) => {
      const attempt = { _id: new mongoose.Types.ObjectId(), ...doc };
      attempts.push(attempt);
      return attempt;
    }) as unknown as typeof QuizAttemptModel.create);

    // MistakeModel mocks
    vi.spyOn(MistakeModel, 'findOne').mockImplementation((async (query: Record<string, unknown>) => {
      return (
        mistakes.find(
          (m) =>
            String(m.userId) === String(query.userId) &&
            (query._id ? String(m._id) === String(query._id) : m.questionSnapshot === query.questionSnapshot),
        ) ?? null
      );
    }) as unknown as typeof MistakeModel.findOne);

    vi.spyOn(MistakeModel, 'create').mockImplementation((async (doc: Record<string, unknown>) => {
      const rec = {
        _id: new mongoose.Types.ObjectId(),
        ...doc,
        createdAt: new Date(),
        updatedAt: new Date(),
        save: async () => {},
      };
      mistakes.push(rec);
      return rec;
    }) as unknown as typeof MistakeModel.create);

    vi.spyOn(MistakeModel, 'find').mockImplementation(((query: { userId: unknown }) => {
      const matched = mistakes.filter((m) => String(m.userId) === String(query.userId));
      return {
        sort: () => ({ skip: () => ({ limit: async () => matched }) }),
      } as unknown as ReturnType<typeof MistakeModel.find>;
    }) as typeof MistakeModel.find);

    vi.spyOn(MistakeModel, 'countDocuments').mockImplementation((async (query: { userId: unknown }) => {
      return mistakes.filter((m) => String(m.userId) === String(query.userId)).length;
    }) as unknown as typeof MistakeModel.countDocuments);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    resetAIProvider();
  });

  it('supports Notes CRUD, AI note generation, and cross-user isolation', async () => {
    const headersA = authHeadersFor(userAId);
    const headersB = authHeadersFor(userBId);

    // AI note draft generation
    const genRes = await request(app)
      .post('/api/v1/notes/generate')
      .set('Cookie', headersA.Cookie)
      .set('X-CSRF-Token', headersA['X-CSRF-Token'])
      .send({ sourceText: 'Gauss Law in electrostatics', format: 'short_notes', topicName: 'Gauss Law' });
    expect(genRes.status).toBe(200);
    expect(genRes.body.data.draft.title).toContain('Gauss Law');

    // Create note
    const created = await request(app)
      .post('/api/v1/notes')
      .set('Cookie', headersA.Cookie)
      .set('X-CSRF-Token', headersA['X-CSRF-Token'])
      .send({
        title: genRes.body.data.draft.title,
        content: genRes.body.data.draft.content,
        subjectName: 'Physics',
        sourceType: 'ai_generated',
      });
    expect(created.status).toBe(201);
    const noteId = created.body.data.note.id as string;

    // Cross-user access blocked
    const readB = await request(app).get(`/api/v1/notes/${noteId}`).set('Cookie', headersB.Cookie);
    expect(readB.status).toBe(404);

    // Update & delete by owner
    const updated = await request(app)
      .patch(`/api/v1/notes/${noteId}`)
      .set('Cookie', headersA.Cookie)
      .set('X-CSRF-Token', headersA['X-CSRF-Token'])
      .send({ pinned: true, favourite: true });
    expect(updated.status).toBe(200);
    expect(updated.body.data.note.pinned).toBe(true);

    const del = await request(app)
      .delete(`/api/v1/notes/${noteId}`)
      .set('Cookie', headersA.Cookie)
      .set('X-CSRF-Token', headersA['X-CSRF-Token']);
    expect(del.status).toBe(200);
  });

  it('implements deterministic flashcard review scheduling and deck progress', async () => {
    const now = new Date('2026-12-23T12:00:00Z');
    expect(computeNextReview(0, 'again', now).nextIntervalDays).toBe(0);
    expect(computeNextReview(0, 'good', now).nextIntervalDays).toBe(1);
    expect(computeNextReview(2, 'good', now).nextIntervalDays).toBe(4);
    expect(computeNextReview(0, 'easy', now).nextIntervalDays).toBe(3);

    const headersA = authHeadersFor(userAId);
    const genDrafts = await request(app)
      .post('/api/v1/flashcards/generate')
      .set('Cookie', headersA.Cookie)
      .set('X-CSRF-Token', headersA['X-CSRF-Token'])
      .send({ sourceText: 'Electrostatics concepts', count: 2 });
    expect(genDrafts.status).toBe(200);
    expect(genDrafts.body.data.draft.cards).toHaveLength(2);

    const savedSet = await request(app)
      .post('/api/v1/flashcards/sets')
      .set('Cookie', headersA.Cookie)
      .set('X-CSRF-Token', headersA['X-CSRF-Token'])
      .send(genDrafts.body.data.draft);
    expect(savedSet.status).toBe(201);
    const firstCardId = savedSet.body.data.deck.cards[0].id as string;

    const reviewed = await request(app)
      .post(`/api/v1/flashcards/cards/${firstCardId}/review`)
      .set('Cookie', headersA.Cookie)
      .set('X-CSRF-Token', headersA['X-CSRF-Token'])
      .send({ confidence: 'easy' });
    expect(reviewed.status).toBe(200);
    expect(reviewed.body.data.card.intervalDays).toBe(3);
    expect(reviewed.body.data.card.reviewCount).toBe(1);
  });

  it('rejects malformed AI MCQs, hides answers pre-submit, grades server-side, and populates Mistake Bank', async () => {
    expect(() =>
      validateGeneratedMCQs([
        { prompt: 'Bad Q', options: ['OnlyOne'], correctAnswer: 'Missing', explanation: 'None' },
      ]),
    ).toThrow();

    const headersA = authHeadersFor(userAId);
    const genQuiz = await request(app)
      .post('/api/v1/quizzes/generate')
      .set('Cookie', headersA.Cookie)
      .set('X-CSRF-Token', headersA['X-CSRF-Token'])
      .send({ subjectName: 'Physics', topicName: 'Electrostatics', questionCount: 2 });

    expect(genQuiz.status).toBe(201);
    const quiz = genQuiz.body.data.quiz;
    // Correct answers and explanations must NOT be exposed before submission
    expect(quiz.questions[0].correctAnswer).toBeUndefined();
    expect(quiz.questions[0].explanation).toBeUndefined();

    // Submit 1 correct, 1 wrong
    const submitRes = await request(app)
      .post(`/api/v1/quizzes/${quiz.id}/submit`)
      .set('Cookie', headersA.Cookie)
      .set('X-CSRF-Token', headersA['X-CSRF-Token'])
      .send({
        idempotencyKey: 'quiz-submit-key-1',
        answers: [
          { questionId: quiz.questions[0].id, selectedAnswer: 'Coulomb' },
          { questionId: quiz.questions[1].id, selectedAnswer: 'Ohm Law' },
        ],
      });

    expect(submitRes.status).toBe(201);
    expect(submitRes.body.data.result.score).toBe(1);
    expect(submitRes.body.data.result.maxScore).toBe(2);
    expect(submitRes.body.data.mistakesRecorded).toBe(1);

    // Mistake Bank now contains only the 1 incorrect question
    const mistakesRes = await request(app)
      .get('/api/v1/mistakes')
      .set('Cookie', headersA.Cookie);
    expect(mistakesRes.status).toBe(200);
    expect(mistakesRes.body.data.mistakes).toHaveLength(1);
    expect(mistakesRes.body.data.mistakes[0].studentAnswer).toBe('Ohm Law');
    expect(mistakesRes.body.data.mistakes[0].correctAnswer).toBe('Gauss Law');
  });
});
