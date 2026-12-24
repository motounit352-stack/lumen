import mongoose from 'mongoose';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from './app.js';
import * as dbConn from './database/connection.js';
import { StudentProfileModel, UserModel } from './models/index.js';
import { hashPassword } from './utils/password.js';

const app = createApp();

interface FakeUserRecord {
  _id: mongoose.Types.ObjectId;
  email: string;
  passwordHash: string;
  displayName: string;
  avatarUrl?: string;
  role: 'student';
  status: 'active' | 'pending_deletion' | 'suspended';
  subscriptionTier: 'free' | 'premium';
  sessionVersion: number;
  resetPasswordTokenHash?: string;
  resetPasswordExpiresAt?: Date;
  createdAt: Date;
  save: () => Promise<void>;
}

interface FakeProfileRecord {
  userId: mongoose.Types.ObjectId;
  educationLevel: 'school' | 'senior_secondary' | 'university' | 'independent';
  boardOrCurriculum: 'CBSE' | 'ICSE_CISCE' | 'NIOS' | 'State_Board' | 'University' | 'Custom';
  boardLabel?: string;
  gradeOrCourse?: string;
  semester?: string;
  institutionName?: string;
  subjects: string[];
  preferredLanguage: 'english' | 'hindi' | 'hinglish';
  explanationMode: 'guided_hint' | 'full_explanation';
  learningGoals?: string;
  studyPreferences?: {
    dailyGoalMinutes?: number;
    preferredStudyTime?: 'morning' | 'afternoon' | 'evening' | 'night' | 'flexible';
    remindersEnabled?: boolean;
  };
  onboardingCompleted: boolean;
}

describe('Phase 3 Authentication & Student Profile API', () => {
  const users: FakeUserRecord[] = [];
  const profiles: FakeProfileRecord[] = [];

  beforeEach(() => {
    users.length = 0;
    profiles.length = 0;

    vi.spyOn(dbConn, 'isDatabaseConnected').mockReturnValue(true);

    vi.spyOn(UserModel, 'findOne').mockImplementation(((query: Record<string, unknown>) => {
      const findMatch = () =>
        users.find((u) => {
          if (query.email && u.email !== query.email) return false;
          if (
            query.resetPasswordTokenHash &&
            u.resetPasswordTokenHash !== query.resetPasswordTokenHash
          ) {
            return false;
          }
          if (
            query.resetPasswordExpiresAt &&
            (!u.resetPasswordExpiresAt || u.resetPasswordExpiresAt <= new Date())
          ) {
            return false;
          }
          return true;
        }) ?? null;

      return {
        select: () => ({
          lean: async () => findMatch(),
          then: (resolve: (val: unknown) => void) => resolve(findMatch()),
        }),
        then: (resolve: (val: unknown) => void) => resolve(findMatch()),
      } as unknown as ReturnType<typeof UserModel.findOne>;
    }) as typeof UserModel.findOne);

    vi.spyOn(UserModel, 'findById').mockImplementation(((id: string) => {
      const findMatch = () => users.find((u) => String(u._id) === String(id)) ?? null;
      return {
        select: () => ({
          lean: async () => findMatch(),
          then: (resolve: (val: unknown) => void) => resolve(findMatch()),
        }),
        then: (resolve: (val: unknown) => void) => resolve(findMatch()),
      } as unknown as ReturnType<typeof UserModel.findById>;
    }) as typeof UserModel.findById);

    vi.spyOn(UserModel, 'create').mockImplementation((async (doc: Partial<FakeUserRecord>) => {
      const record: FakeUserRecord = {
        _id: new mongoose.Types.ObjectId(),
        email: String(doc.email),
        passwordHash: String(doc.passwordHash),
        displayName: String(doc.displayName),
        role: 'student',
        status: 'active',
        subscriptionTier: 'free',
        sessionVersion: 1,
        createdAt: new Date(),
        save: async () => {},
      };
      users.push(record);
      return record;
    }) as unknown as typeof UserModel.create);

    vi.spyOn(StudentProfileModel, 'create').mockImplementation((async (
      doc: Partial<FakeProfileRecord>,
    ) => {
      const record: FakeProfileRecord = {
        userId: doc.userId as mongoose.Types.ObjectId,
        educationLevel: doc.educationLevel ?? 'school',
        boardOrCurriculum: doc.boardOrCurriculum ?? 'Custom',
        subjects: doc.subjects ?? [],
        preferredLanguage: doc.preferredLanguage ?? 'english',
        explanationMode: doc.explanationMode ?? 'full_explanation',
        onboardingCompleted: doc.onboardingCompleted ?? false,
      };
      profiles.push(record);
      return record;
    }) as unknown as typeof StudentProfileModel.create);

    vi.spyOn(StudentProfileModel, 'findOne').mockImplementation((async (query: { userId: unknown }) => {
      return profiles.find((p) => String(p.userId) === String(query.userId)) ?? null;
    }) as unknown as typeof StudentProfileModel.findOne);

    vi.spyOn(StudentProfileModel, 'findOneAndUpdate').mockImplementation((async (
      query: { userId: unknown },
      update: { $set: Partial<FakeProfileRecord> },
    ) => {
      const existing = profiles.find((p) => String(p.userId) === String(query.userId));
      if (!existing) return null;
      Object.assign(existing, update.$set);
      return existing;
    }) as unknown as typeof StudentProfileModel.findOneAndUpdate);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('registers a student with Argon2id hash, sets HttpOnly cookies, and prevents duplicate email', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      fullName: 'Aarav Sharma',
      email: 'Aarav@Example.COM',
      password: 'Password123',
      confirmPassword: 'Password123',
      acceptTermsAndPrivacy: true,
    });

    expect(res.status).toBe(201);
    expect(res.body.data.user.email).toBe('aarav@example.com');
    expect(res.body.data.user.passwordHash).toBeUndefined();
    expect(users[0].passwordHash).toMatch(/^\$argon2id\$/);

    const setCookies = res.headers['set-cookie'] as unknown as string[];
    expect(setCookies.some((c) => c.includes('lumen_access_token=') && c.includes('HttpOnly'))).toBe(
      true,
    );
    expect(setCookies.some((c) => c.includes('lumen_refresh_token=') && c.includes('HttpOnly'))).toBe(
      true,
    );

    const dupRes = await request(app).post('/api/v1/auth/register').send({
      fullName: 'Aarav Sharma',
      email: 'aarav@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
      acceptTermsAndPrivacy: true,
    });
    expect(dupRes.status).toBe(409);
    expect(dupRes.body.error.code).toBe('EMAIL_ALREADY_EXISTS');
  });

  it('prevents user enumeration on login and authenticates valid credentials', async () => {
    const passwordHash = await hashPassword('SecretPass123');
    const userId = new mongoose.Types.ObjectId();
    users.push({
      _id: userId,
      email: 'priya@example.com',
      passwordHash,
      displayName: 'Priya Verma',
      role: 'student',
      status: 'active',
      subscriptionTier: 'free',
      sessionVersion: 1,
      createdAt: new Date(),
      save: async () => {},
    });
    profiles.push({
      userId,
      educationLevel: 'senior_secondary',
      boardOrCurriculum: 'CBSE',
      subjects: ['Physics'],
      preferredLanguage: 'hinglish',
      explanationMode: 'full_explanation',
      onboardingCompleted: true,
    });

    const wrongEmail = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'missing@example.com', password: 'SecretPass123' });
    const wrongPass = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'priya@example.com', password: 'WrongPassword1' });

    expect(wrongEmail.status).toBe(401);
    expect(wrongPass.status).toBe(401);
    expect(wrongEmail.body.error.message).toBe(wrongPass.body.error.message);

    const okLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'priya@example.com', password: 'SecretPass123' });
    expect(okLogin.status).toBe(200);
    expect(okLogin.body.data.user.displayName).toBe('Priya Verma');
    expect(okLogin.body.data.user.passwordHash).toBeUndefined();
  });

  it('enforces auth & CSRF protection on profile updates and supports refresh/logout', async () => {
    const agent = request.agent(app);

    const unauth = await agent.get('/api/v1/profile');
    expect(unauth.status).toBe(401);

    const reg = await agent.post('/api/v1/auth/register').send({
      fullName: 'Rohan Das',
      email: 'rohan@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
      acceptTermsAndPrivacy: true,
    });
    const csrfToken = reg.body.data.csrfToken as string;

    // Missing CSRF header must be blocked
    const noCsrf = await agent.patch('/api/v1/profile').send({
      boardOrCurriculum: 'University',
      subjects: ['Microeconomics'],
    });
    expect(noCsrf.status).toBe(403);
    expect(noCsrf.body.error.code).toBe('CSRF_TOKEN_INVALID');

    // Valid CSRF updates profile cleanly
    const updated = await agent
      .patch('/api/v1/profile')
      .set('X-CSRF-Token', csrfToken)
      .send({
        educationLevel: 'university',
        boardOrCurriculum: 'University',
        boardLabel: 'Delhi University',
        institutionName: 'Hindu College',
        subjects: ['Microeconomics', 'Statistics'],
        preferredLanguage: 'hinglish',
        onboardingCompleted: true,
      });

    expect(updated.status).toBe(200);
    expect(updated.body.data.profile.boardOrCurriculum).toBe('University');
    expect(updated.body.data.profile.subjects).toEqual(['Microeconomics', 'Statistics']);

    // Refresh works with CSRF
    const refreshed = await agent.post('/api/v1/auth/refresh').set('X-CSRF-Token', csrfToken);
    expect(refreshed.status).toBe(200);
    const newCsrf = refreshed.body.data.csrfToken as string;

    // Logout clears session
    const loggedOut = await agent.post('/api/v1/auth/logout').set('X-CSRF-Token', newCsrf);
    expect(loggedOut.status).toBe(200);

    const afterLogout = await agent.get('/api/v1/auth/me');
    expect(afterLogout.status).toBe(401);
  });

  it('supports forgot-password and reset-password while invalidating old sessions', async () => {
    const reg = await request(app).post('/api/v1/auth/register').send({
      fullName: 'Meera Nair',
      email: 'meera@example.com',
      password: 'OldPassword1',
      confirmPassword: 'OldPassword1',
      acceptTermsAndPrivacy: true,
    });
    const oldCookies = reg.headers['set-cookie'];

    const forgot = await request(app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: 'meera@example.com' });
    expect(forgot.status).toBe(200);
    const resetToken = forgot.body.data.devResetToken as string;
    expect(resetToken).toBeDefined();

    const reset = await request(app).post('/api/v1/auth/reset-password').send({
      token: resetToken,
      password: 'NewPassword2',
      confirmPassword: 'NewPassword2',
    });
    expect(reset.status).toBe(200);

    // Old session cookie must now be rejected because sessionVersion incremented
    const staleSession = await request(app)
      .get('/api/v1/auth/me')
      .set('Cookie', oldCookies);
    expect(staleSession.status).toBe(401);

    // Login with new password succeeds
    const newLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'meera@example.com', password: 'NewPassword2' });
    expect(newLogin.status).toBe(200);
  });
});
