import mongoose from 'mongoose';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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
  RevisionItemModel,
  StudentProfileModel,
  StudyPlanModel,
  StudySessionModel,
  UserModel,
} from './models/index.js';
import { computeRealStudyStreak } from './services/analytics.service.js';
import { signAccessToken } from './utils/tokens.js';

const app = createApp();

function authHeadersFor(userId: mongoose.Types.ObjectId, csrf = 'csrf-token-6') {
  const accessToken = signAccessToken(String(userId), 1);
  return {
    Cookie: [`lumen_access_token=${accessToken}`, `lumen_csrf_token=${csrf}`],
    'X-CSRF-Token': csrf,
  };
}

describe('Phase 6: Study Planner, Revision Center, Focus Room & Analytics', () => {
  const userAId = new mongoose.Types.ObjectId();
  const userBId = new mongoose.Types.ObjectId();

  const plans: Array<Record<string, unknown>> = [];
  const sessions: Array<Record<string, unknown>> = [];
  const revisionItems: Array<Record<string, unknown>> = [];

  const mockAI: AIProvider = {
    providerName: 'gemini',
    modelName: 'gemini-2.5-flash',
    isConfigured: () => true,
    async generateDoubtExplanation() {
      return { content: 'ok', suggestedFollowUps: [], provenanceTag: 'general_ai' };
    },
    async generateStudyNote() {
      return { title: 'Note', content: 'Body', tags: [] };
    },
    async generateFlashcards() {
      return { setTitle: 'Deck', cards: [{ front: 'Q', back: 'A' }] };
    },
    async generateQuizMCQs() {
      return {
        title: 'Quiz',
        questions: [{ prompt: 'Q1?', options: ['A', 'B', 'C', 'D'], correctAnswer: 'A', explanation: 'E' }],
      };
    },
    async generateStudyPlan(input) {
      return {
        planTitle: 'Balanced Weekly Plan',
        rationale: 'Respects daily available minutes with breaks.',
        tasks: [
          {
            title: 'Physics: Electrostatics Revision',
            subjectName: 'Physics',
            scheduledDate: input.startDateIso,
            startTime: '17:00',
            endTime: '17:45',
            durationMin: 45,
            priority: 'high',
            includesBreakNote: '10m break after',
          },
        ],
        usage: { inputTokens: 90, outputTokens: 110 },
      };
    },
  };

  beforeEach(() => {
    plans.length = 0;
    sessions.length = 0;
    revisionItems.length = 0;
    setAIProviderForTesting(mockAI);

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
      subjects: ['Physics', 'Mathematics'],
      preferredLanguage: 'english',
    })) as unknown as typeof StudentProfileModel.findOne);

    vi.spyOn(AIUsageModel, 'create').mockImplementation((async (d: Record<string, unknown>) => d) as unknown as typeof AIUsageModel.create);
    vi.spyOn(AIUsageModel, 'countDocuments').mockImplementation((async () => 0) as unknown as typeof AIUsageModel.countDocuments);

    // StudyPlanModel mocks
    vi.spyOn(StudyPlanModel, 'findOne').mockImplementation((async (query: { userId: unknown }) => {
      return plans.find((p) => String(p.userId) === String(query.userId)) ?? null;
    }) as unknown as typeof StudyPlanModel.findOne);

    vi.spyOn(StudyPlanModel, 'create').mockImplementation((async (doc: Record<string, unknown>) => {
      const plan: Record<string, unknown> = {
        _id: new mongoose.Types.ObjectId(),
        ...doc,
        tasks: [],
        examDates: [],
        save: async () => {
          const tasks = plan.tasks as Array<Record<string, unknown>>;
          for (const t of tasks) {
            if (!t._id) t._id = new mongoose.Types.ObjectId();
          }
        },
      };
      plans.push(plan);
      return plan;
    }) as unknown as typeof StudyPlanModel.create);

    // StudySessionModel mocks
    vi.spyOn(StudySessionModel, 'create').mockImplementation((async (doc: Record<string, unknown>) => {
      const rec = { _id: new mongoose.Types.ObjectId(), ...doc };
      sessions.push(rec);
      return rec;
    }) as unknown as typeof StudySessionModel.create);

    vi.spyOn(StudySessionModel, 'find').mockImplementation(((query: { userId: unknown }) => {
      const matched = sessions.filter((s) => String(s.userId) === String(query.userId));
      return {
        sort: () => ({
          skip: () => ({ limit: async () => matched }),
          limit: async () => matched,
        }),
        then: (resolve: (val: unknown) => void) => resolve(matched),
      } as unknown as ReturnType<typeof StudySessionModel.find>;
    }) as typeof StudySessionModel.find);

    // RevisionItemModel mocks
    vi.spyOn(RevisionItemModel, 'findOne').mockImplementation((async (query: Record<string, unknown>) => {
      return (
        revisionItems.find(
          (r) => String(r.userId) === String(query.userId) && r.sourceId === query.sourceId,
        ) ?? null
      );
    }) as unknown as typeof RevisionItemModel.findOne);

    vi.spyOn(RevisionItemModel, 'create').mockImplementation((async (doc: Record<string, unknown>) => {
      const rec = { _id: new mongoose.Types.ObjectId(), ...doc, save: async () => {} };
      revisionItems.push(rec);
      return rec;
    }) as unknown as typeof RevisionItemModel.create);

    vi.spyOn(RevisionItemModel, 'find').mockImplementation(((query: { userId: unknown; status: string }) => {
      const matched = revisionItems.filter(
        (r) => String(r.userId) === String(query.userId) && r.status === query.status,
      );
      return {
        sort: () => ({ limit: async () => matched }),
        then: (resolve: (val: unknown) => void) => resolve(matched),
      } as unknown as ReturnType<typeof RevisionItemModel.find>;
    }) as typeof RevisionItemModel.find);

    vi.spyOn(RevisionItemModel, 'findOneAndUpdate').mockImplementation((async (
      query: { _id: unknown; userId: unknown },
      update: { $set: Record<string, unknown> },
    ) => {
      const found = revisionItems.find(
        (r) => String(r._id) === String(query._id) && String(r.userId) === String(query.userId),
      );
      if (!found) return null;
      Object.assign(found, update.$set);
      return found;
    }) as unknown as typeof RevisionItemModel.findOneAndUpdate);

    // Empty defaults for aggregated modules
    vi.spyOn(FlashcardModel, 'find').mockImplementation((async () => []) as unknown as typeof FlashcardModel.find);
    vi.spyOn(MistakeModel, 'find').mockImplementation((() => ({
      sort: () => ({ limit: async () => [] }),
      then: (resolve: (val: unknown) => void) => resolve([]),
    })) as unknown as typeof MistakeModel.find);
    vi.spyOn(QuizAttemptModel, 'find').mockImplementation((() => ({
      sort: () => ({ limit: async () => [] }),
      then: (resolve: (val: unknown) => void) => resolve([]),
    })) as unknown as typeof QuizAttemptModel.find);
    vi.spyOn(QuizModel, 'find').mockImplementation((async () => []) as unknown as typeof QuizModel.find);
    vi.spyOn(NoteModel, 'find').mockImplementation((() => ({
      sort: () => ({ limit: async () => [] }),
    })) as unknown as typeof NoteModel.find);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    resetAIProvider();
  });

  it('supports Study Planner task CRUD, overlap warnings, AI plan draft & confirmation, and user isolation', async () => {
    const headersA = authHeadersFor(userAId);
    const headersB = authHeadersFor(userBId);
    const todayIso = new Date().toISOString().slice(0, 10);

    const t1 = await request(app)
      .post('/api/v1/planner/tasks')
      .set('Cookie', headersA.Cookie)
      .set('X-CSRF-Token', headersA['X-CSRF-Token'])
      .send({
        title: 'Solve Capacitors Numericals',
        subjectName: 'Physics',
        scheduledDate: todayIso,
        startTime: '17:00',
        endTime: '17:45',
        durationMin: 45,
        priority: 'high',
      });
    expect(t1.status).toBe(201);
    expect(t1.body.data.overlapWarning).toBe(false);
    const taskId = t1.body.data.task.id as string;

    // Overlapping slot triggers warning
    const t2 = await request(app)
      .post('/api/v1/planner/tasks')
      .set('Cookie', headersA.Cookie)
      .set('X-CSRF-Token', headersA['X-CSRF-Token'])
      .send({
        title: 'Overlapping Chemistry Task',
        scheduledDate: todayIso,
        startTime: '17:15',
        endTime: '18:00',
        durationMin: 45,
      });
    expect(t2.status).toBe(201);
    expect(t2.body.data.overlapWarning).toBe(true);

    // User B cannot modify User A's task
    const bPatch = await request(app)
      .patch(`/api/v1/planner/tasks/${taskId}`)
      .set('Cookie', headersB.Cookie)
      .set('X-CSRF-Token', headersB['X-CSRF-Token'])
      .send({ status: 'completed' });
    expect(bPatch.status).toBe(404);

    // User A marks task completed
    const aPatch = await request(app)
      .patch(`/api/v1/planner/tasks/${taskId}`)
      .set('Cookie', headersA.Cookie)
      .set('X-CSRF-Token', headersA['X-CSRF-Token'])
      .send({ status: 'completed' });
    expect(aPatch.status).toBe(200);
    expect(aPatch.body.data.task.status).toBe('completed');

    // AI plan generation & confirmation
    const aiPlan = await request(app)
      .post('/api/v1/planner/generate')
      .set('Cookie', headersA.Cookie)
      .set('X-CSRF-Token', headersA['X-CSRF-Token'])
      .send({ subjects: ['Physics'], dailyAvailableMinutes: 120, startDateIso: todayIso });
    expect(aiPlan.status).toBe(200);
    expect(aiPlan.body.data.draft.isAIGenerated).toBe(true);

    const confirm = await request(app)
      .post('/api/v1/planner/confirm-draft')
      .set('Cookie', headersA.Cookie)
      .set('X-CSRF-Token', headersA['X-CSRF-Token'])
      .send({ tasks: aiPlan.body.data.draft.tasks });
    expect(confirm.status).toBe(201);
    expect(confirm.body.data.plan.tasks.length).toBe(3);
  });

  it('rejects incomplete focus sessions, persists completed sessions, and computes real analytics & streak', async () => {
    const todayIso = new Date().toISOString().slice(0, 10);
    const yesterdayIso = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    expect(computeRealStudyStreak(new Set([todayIso, yesterdayIso]), todayIso)).toBe(2);
    expect(computeRealStudyStreak(new Set(), todayIso)).toBe(0);

    const headersA = authHeadersFor(userAId);

    const incomplete = await request(app)
      .post('/api/v1/focus/sessions')
      .set('Cookie', headersA.Cookie)
      .set('X-CSRF-Token', headersA['X-CSRF-Token'])
      .send({
        mode: 'pomodoro',
        plannedDurationSec: 1500,
        actualDurationSec: 600,
        startedAt: new Date(Date.now() - 600000).toISOString(),
        endedAt: new Date().toISOString(),
        completed: false,
      });
    expect(incomplete.status).toBe(400);

    const completed = await request(app)
      .post('/api/v1/focus/sessions')
      .set('Cookie', headersA.Cookie)
      .set('X-CSRF-Token', headersA['X-CSRF-Token'])
      .send({
        subjectName: 'Physics',
        mode: 'pomodoro',
        plannedDurationSec: 1500,
        actualDurationSec: 1500,
        startedAt: new Date(Date.now() - 1500000).toISOString(),
        endedAt: new Date().toISOString(),
        completed: true,
      });
    expect(completed.status).toBe(201);

    const analytics = await request(app).get('/api/v1/analytics?days=30').set('Cookie', headersA.Cookie);
    expect(analytics.status).toBe(200);
    expect(analytics.body.data.analytics.studyTimeMinutes).toBe(25);
    expect(analytics.body.data.analytics.studyStreakDays).toBe(1);

    const dashboard = await request(app).get('/api/v1/analytics/dashboard').set('Cookie', headersA.Cookie);
    expect(dashboard.status).toBe(200);
    expect(dashboard.body.data.dashboard.focusSummary.totalMinutes30d).toBe(25);
  });

  it('schedules and completes Revision Center items without cross-user leakage', async () => {
    const headersA = authHeadersFor(userAId);
    const headersB = authHeadersFor(userBId);
    const todayIso = new Date().toISOString().slice(0, 10);

    const created = await request(app)
      .post('/api/v1/revision/items')
      .set('Cookie', headersA.Cookie)
      .set('X-CSRF-Token', headersA['X-CSRF-Token'])
      .send({ title: 'Revise Gauss Law', subjectName: 'Physics', dueDate: todayIso });
    expect(created.status).toBe(201);
    const itemId = created.body.data.item._id as string;

    const queueA = await request(app).get('/api/v1/revision').set('Cookie', headersA.Cookie);
    expect(queueA.status).toBe(200);
    expect(queueA.body.data.today).toHaveLength(1);

    const completeB = await request(app)
      .post(`/api/v1/revision/items/${itemId}/complete`)
      .set('Cookie', headersB.Cookie)
      .set('X-CSRF-Token', headersB['X-CSRF-Token']);
    expect(completeB.status).toBe(404);

    const completeA = await request(app)
      .post(`/api/v1/revision/items/${itemId}/complete`)
      .set('Cookie', headersA.Cookie)
      .set('X-CSRF-Token', headersA['X-CSRF-Token']);
    expect(completeA.status).toBe(200);
  });
});
