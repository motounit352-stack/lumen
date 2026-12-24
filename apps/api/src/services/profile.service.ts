import { StudentProfileModel, UserModel } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import type { UpdateProfileInput } from '../validators/profile.validator.js';
import { toSafeProfile, toSafeUser } from './auth.service.js';

export async function getStudentProfile(userId: string) {
  const user = await UserModel.findById(userId);
  if (!user || user.status !== 'active') {
    throw new ApiError(404, 'USER_NOT_FOUND', 'Student account not found');
  }

  let profile = await StudentProfileModel.findOne({ userId: user._id });
  if (!profile) {
    profile = await StudentProfileModel.create({
      userId: user._id,
      educationLevel: 'school',
      boardOrCurriculum: 'Custom',
      subjects: [],
      preferredLanguage: 'english',
      explanationMode: 'full_explanation',
      onboardingCompleted: false,
    });
  }

  return {
    user: toSafeUser(user),
    profile: toSafeProfile(profile),
  };
}

export async function updateStudentProfile(userId: string, input: UpdateProfileInput) {
  const user = await UserModel.findById(userId);
  if (!user || user.status !== 'active') {
    throw new ApiError(404, 'USER_NOT_FOUND', 'Student account not found');
  }

  if (input.fullName !== undefined) {
    user.displayName = input.fullName;
  }
  if (input.avatarUrl !== undefined) {
    user.avatarUrl = input.avatarUrl || undefined;
  }
  await user.save();

  const profileUpdates: Record<string, unknown> = {};
  const profileKeys = [
    'educationLevel',
    'boardOrCurriculum',
    'boardLabel',
    'gradeOrCourse',
    'semester',
    'institutionName',
    'subjects',
    'preferredLanguage',
    'explanationMode',
    'learningGoals',
    'studyPreferences',
    'onboardingCompleted',
  ] as const;

  for (const key of profileKeys) {
    if (input[key] !== undefined) {
      profileUpdates[key] = input[key];
    }
  }

  const profile = await StudentProfileModel.findOneAndUpdate(
    { userId: user._id },
    { $set: profileUpdates },
    { new: true, upsert: true, runValidators: true },
  );

  return {
    user: toSafeUser(user),
    profile: toSafeProfile(profile),
  };
}

export async function requestAccountDeletion(userId: string) {
  const user = await UserModel.findById(userId);
  if (!user) {
    throw new ApiError(404, 'USER_NOT_FOUND', 'Student account not found');
  }

  user.status = 'pending_deletion';
  user.sessionVersion += 1;
  await user.save();
}
