import { MistakeModel, type IMistake } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import type { RetryMistakeInput, UpdateMistakeInput } from '../validators/mistake.validator.js';

export function toMistakeDto(m: IMistake) {
  return {
    id: String(m._id),
    attemptId: m.attemptId ? String(m.attemptId) : undefined,
    subjectName: m.subjectName,
    topicName: m.topicName,
    difficulty: m.difficulty,
    questionSnapshot: m.questionSnapshot,
    options: m.options ?? [],
    studentAnswer: m.studentAnswer,
    correctAnswer: m.correctAnswer,
    explanation: m.explanation,
    personalNote: m.personalNote,
    reviewStatus: m.reviewStatus,
    repeatCount: m.repeatCount,
    createdAt: m.createdAt,
    updatedAt: m.updatedAt,
  };
}

export async function listMistakes(
  userId: string,
  filters: {
    subjectName?: string;
    topicName?: string;
    reviewStatus?: 'needs_review' | 'reviewed' | 'resolved';
    page: number;
    limit: number;
  },
) {
  const query: Record<string, unknown> = { userId };
  if (filters.subjectName) query.subjectName = filters.subjectName;
  if (filters.topicName) query.topicName = filters.topicName;
  if (filters.reviewStatus) query.reviewStatus = filters.reviewStatus;

  const skip = (filters.page - 1) * filters.limit;
  const [items, total] = await Promise.all([
    MistakeModel.find(query).sort({ createdAt: -1 }).skip(skip).limit(filters.limit),
    MistakeModel.countDocuments(query),
  ]);

  return {
    mistakes: items.map(toMistakeDto),
    pagination: {
      page: filters.page,
      limit: filters.limit,
      total,
      hasMore: skip + items.length < total,
    },
  };
}

export async function updateMistake(
  userId: string,
  mistakeId: string,
  input: UpdateMistakeInput,
) {
  const updated = await MistakeModel.findOneAndUpdate(
    { _id: mistakeId, userId },
    { $set: input },
    { new: true, runValidators: true },
  );
  if (!updated) {
    throw new ApiError(404, 'MISTAKE_NOT_FOUND', 'Mistake entry not found');
  }
  return toMistakeDto(updated);
}

export async function retryMistake(
  userId: string,
  mistakeId: string,
  input: RetryMistakeInput,
) {
  const mistake = await MistakeModel.findOne({ _id: mistakeId, userId });
  if (!mistake) {
    throw new ApiError(404, 'MISTAKE_NOT_FOUND', 'Mistake entry not found');
  }

  const isCorrect = input.selectedAnswer.trim() === mistake.correctAnswer.trim();
  if (isCorrect) {
    mistake.reviewStatus = 'resolved';
  } else {
    mistake.repeatCount += 1;
    mistake.studentAnswer = input.selectedAnswer;
    mistake.reviewStatus = 'needs_review';
  }
  await mistake.save();

  return {
    isCorrect,
    mistake: toMistakeDto(mistake),
  };
}

/**
 * Removing a mistake from Mistake Bank intentionally preserves the original QuizAttempt.
 */
export async function deleteMistake(userId: string, mistakeId: string) {
  const deleted = await MistakeModel.findOneAndDelete({ _id: mistakeId, userId });
  if (!deleted) {
    throw new ApiError(404, 'MISTAKE_NOT_FOUND', 'Mistake entry not found');
  }
  return { deleted: true };
}
