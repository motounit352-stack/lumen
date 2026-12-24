import { StudentProfileModel, UserModel, type IStudentProfile, type IUser } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { logger } from '../utils/logger.js';
import { hashPassword, verifyDummyPassword, verifyPassword } from '../utils/password.js';
import {
  generateOpaqueResetToken,
  hashOpaqueToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/tokens.js';
import type {
  ChangePasswordInput,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
} from '../validators/auth.validator.js';

export interface SafeUserDto {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  role: 'student';
  status: string;
  subscriptionTier: 'free' | 'premium';
  createdAt: Date;
}

export interface SafeProfileDto {
  educationLevel: IStudentProfile['educationLevel'];
  boardOrCurriculum: IStudentProfile['boardOrCurriculum'];
  boardLabel?: string;
  gradeOrCourse?: string;
  semester?: string;
  institutionName?: string;
  subjects: string[];
  preferredLanguage: IStudentProfile['preferredLanguage'];
  explanationMode: IStudentProfile['explanationMode'];
  learningGoals?: string;
  studyPreferences?: IStudentProfile['studyPreferences'];
  onboardingCompleted: boolean;
}

export function toSafeUser(user: IUser): SafeUserDto {
  return {
    id: String(user._id),
    email: user.email,
    displayName: user.displayName,
    avatarUrl: user.avatarUrl,
    role: user.role,
    status: user.status,
    subscriptionTier: user.subscriptionTier,
    createdAt: user.createdAt,
  };
}

export function toSafeProfile(profile: IStudentProfile): SafeProfileDto {
  return {
    educationLevel: profile.educationLevel,
    boardOrCurriculum: profile.boardOrCurriculum,
    boardLabel: profile.boardLabel,
    gradeOrCourse: profile.gradeOrCourse,
    semester: profile.semester,
    institutionName: profile.institutionName,
    subjects: profile.subjects ?? [],
    preferredLanguage: profile.preferredLanguage,
    explanationMode: profile.explanationMode,
    learningGoals: profile.learningGoals,
    studyPreferences: profile.studyPreferences,
    onboardingCompleted: profile.onboardingCompleted,
  };
}

function issueTokenPair(user: IUser) {
  const userId = String(user._id);
  const accessToken = signAccessToken(userId, user.sessionVersion);
  const refreshToken = signRefreshToken(userId, user.sessionVersion);
  return { accessToken, refreshToken };
}

export async function registerStudent(input: RegisterInput) {
  const existing = await UserModel.findOne({ email: input.email }).select('_id').lean();
  if (existing) {
    throw new ApiError(409, 'EMAIL_ALREADY_EXISTS', 'An account with this email already exists');
  }

  const passwordHash = await hashPassword(input.password);
  const now = new Date();

  const user = await UserModel.create({
    email: input.email,
    passwordHash,
    displayName: input.fullName,
    role: 'student',
    status: 'active',
    subscriptionTier: 'free',
    sessionVersion: 1,
    termsAcceptedAt: now,
    privacyAcceptedAt: now,
  });

  const profile = await StudentProfileModel.create({
    userId: user._id,
    educationLevel: 'school',
    boardOrCurriculum: 'Custom',
    subjects: [],
    preferredLanguage: 'english',
    explanationMode: 'full_explanation',
    onboardingCompleted: false,
  });

  const tokens = issueTokenPair(user);
  return {
    user: toSafeUser(user),
    profile: toSafeProfile(profile),
    ...tokens,
  };
}

export async function loginStudent(input: LoginInput) {
  const user = await UserModel.findOne({ email: input.email }).select('+passwordHash');

  if (!user || !user.passwordHash) {
    await verifyDummyPassword(input.password);
    throw new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  }

  const passwordMatches = await verifyPassword(user.passwordHash, input.password);
  if (!passwordMatches) {
    throw new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  }

  if (user.status !== 'active') {
    throw new ApiError(
      403,
      'ACCOUNT_INACTIVE',
      'This account is not active. Please contact support if you need assistance.',
    );
  }

  const profile = await StudentProfileModel.findOne({ userId: user._id });
  const tokens = issueTokenPair(user);

  return {
    user: toSafeUser(user),
    profile: profile ? toSafeProfile(profile) : null,
    ...tokens,
  };
}

export async function refreshStudentSession(rawRefreshToken: string) {
  let payload;
  try {
    payload = verifyRefreshToken(rawRefreshToken);
  } catch {
    throw new ApiError(401, 'INVALID_REFRESH_TOKEN', 'Refresh session is invalid or expired');
  }

  const user = await UserModel.findById(payload.sub);
  if (!user || user.status !== 'active' || user.sessionVersion !== payload.sv) {
    throw new ApiError(401, 'INVALID_REFRESH_TOKEN', 'Refresh session is invalid or expired');
  }

  // Rotate sessionVersion slightly? No—rotating refresh JWT jti gives token rotation;
  // incrementing sessionVersion happens on logout-all or password reset.
  const tokens = issueTokenPair(user);
  const profile = await StudentProfileModel.findOne({ userId: user._id });

  return {
    user: toSafeUser(user),
    profile: profile ? toSafeProfile(profile) : null,
    ...tokens,
  };
}

export async function getAuthenticatedSession(userId: string) {
  const user = await UserModel.findById(userId);
  if (!user || user.status !== 'active') {
    throw new ApiError(401, 'UNAUTHORIZED', 'Session is invalid');
  }
  const profile = await StudentProfileModel.findOne({ userId: user._id });
  return {
    user: toSafeUser(user),
    profile: profile ? toSafeProfile(profile) : null,
  };
}

export async function requestPasswordReset(input: ForgotPasswordInput) {
  const user = await UserModel.findOne({ email: input.email });

  if (!user || user.status !== 'active') {
    return { issued: false };
  }

  const rawToken = generateOpaqueResetToken();
  user.resetPasswordTokenHash = hashOpaqueToken(rawToken);
  user.resetPasswordExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
  await user.save();

  // Never log raw tokens or return them in production responses
  logger.info('Password reset token prepared for user', {
    userId: String(user._id),
    expiresInMinutes: 30,
  });

  return {
    issued: true,
    // Expose raw token ONLY in non-production test/dev when email provider is not yet wired
    ...(process.env.NODE_ENV === 'test' ? { devResetToken: rawToken } : {}),
  };
}

export async function resetPasswordWithToken(input: ResetPasswordInput) {
  const tokenHash = hashOpaqueToken(input.token);
  const user = await UserModel.findOne({
    resetPasswordTokenHash: tokenHash,
    resetPasswordExpiresAt: { $gt: new Date() },
  }).select('+resetPasswordTokenHash +resetPasswordExpiresAt +passwordHash');

  if (!user || user.status !== 'active') {
    throw new ApiError(400, 'INVALID_RESET_TOKEN', 'Password reset token is invalid or expired');
  }

  user.passwordHash = await hashPassword(input.password);
  user.resetPasswordTokenHash = undefined;
  user.resetPasswordExpiresAt = undefined;
  user.sessionVersion += 1;
  await user.save();
}

export async function changeStudentPassword(userId: string, input: ChangePasswordInput) {
  const user = await UserModel.findById(userId).select('+passwordHash');
  if (!user || !user.passwordHash || user.status !== 'active') {
    throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  }

  const matches = await verifyPassword(user.passwordHash, input.currentPassword);
  if (!matches) {
    throw new ApiError(400, 'INVALID_CURRENT_PASSWORD', 'Current password is incorrect');
  }

  user.passwordHash = await hashPassword(input.newPassword);
  user.sessionVersion += 1;
  await user.save();
}
