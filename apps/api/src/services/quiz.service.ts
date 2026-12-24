import { getAIProvider } from '../ai/index.js';
import type { StudentAIContext } from '../ai/types.js';
import {
  AIUsageModel,
  MistakeModel,
  NoteModel,
  QuizAttemptModel,
  QuizModel,
  StudentProfileModel,
  type IQuiz,
  type IQuizAttempt,
} from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { getDailyUsageSummary } from './doubt.service.js';
import type { GenerateQuizInput, SubmitQuizInput } from '../validators/quiz.validator.js';

/**
 * Safe quiz projection BEFORE submission:
 * Explicitly omits `correctAnswer` and `explanation` so answers cannot be inspected client-side.
 */
export function toPublicQuizDto(quiz: IQuiz) {
  return {
    id: String(quiz._id),
    title: quiz.title,
    subjectName: quiz.subjectName,
    topicName: quiz.topicName,
    difficulty: quiz.difficulty,
    language: quiz.language,
    mode: quiz.mode,
    timeLimitMinutes: quiz.timeLimitMinutes,
    questionCount: quiz.questions.length,
    questions: quiz.questions.map((q) => ({
      id: String(q._id),
      prompt: q.prompt,
      options: q.options,
    })),
    createdAt: quiz.createdAt,
  };
}

export function toGradedResultDto(quiz: IQuiz, attempt: IQuizAttempt) {
  const answerMap = new Map(
    attempt.answers.map((a) => [String(a.questionId), a]),
  );

  return {
    attemptId: String(attempt._id),
    quizId: String(quiz._id),
    title: quiz.title,
    subjectName: quiz.subjectName,
    topicName: quiz.topicName,
    difficulty: quiz.difficulty,
    score: attempt.score,
    maxScore: attempt.maxScore,
    percentage:
      attempt.maxScore > 0 ? Math.round((attempt.score / attempt.maxScore) * 100) : 0,
    durationSeconds: attempt.durationSeconds,
    submittedAt: attempt.submittedAt,
    breakdown: quiz.questions.map((q) => {
      const ans = answerMap.get(String(q._id));
      return {
        questionId: String(q._id),
        prompt: q.prompt,
        options: q.options,
        selectedAnswer: ans?.selectedAnswer ?? null,
        correctAnswer: q.correctAnswer,
        isCorrect: ans?.isCorrect ?? false,
        explanation: q.explanation,
      };
    }),
  };
}

export async function generateAndSaveQuiz(
  userId: string,
  tier: 'free' | 'premium',
  input: GenerateQuizInput,
) {
  let topicOrSource = input.topicOrSource ?? '';
  let subjectName = input.subjectName;
  let topicName = input.topicName;

  if (input.noteId) {
    const note = await NoteModel.findOne({ _id: input.noteId, userId });
    if (!note) {
      throw new ApiError(404, 'NOTE_NOT_FOUND', 'Source note not found');
    }
    topicOrSource = `${note.title}\n\n${note.content}`;
    subjectName = subjectName ?? note.subjectName;
    topicName = topicName ?? note.topicName;
  }

  if (topicOrSource.trim().length < 2) {
    topicOrSource = [subjectName, topicName].filter(Boolean).join(' — ');
  }

  if (topicOrSource.trim().length < 2) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Provide a topic, subject, source text, or noteId');
  }

  const usageSummary = await getDailyUsageSummary(userId, tier);
  if (usageSummary.remainingToday <= 0) {
    throw new ApiError(
      429,
      'DAILY_QUOTA_EXCEEDED',
      `You have reached your daily limit of ${usageSummary.dailyLimit} AI requests.`,
    );
  }

  const profile = await StudentProfileModel.findOne({ userId });
  const language = input.language ?? profile?.preferredLanguage ?? 'english';
  const studentContext: StudentAIContext = {
    educationLevel: profile?.educationLevel,
    boardOrCurriculum: profile?.boardOrCurriculum,
    gradeOrCourse: profile?.gradeOrCourse,
    subjects: profile?.subjects,
    preferredLanguage: language,
  };

  const provider = getAIProvider();
  const startedAt = Date.now();

  try {
    const generated = await provider.generateQuizMCQs({
      topicOrSource,
      questionCount: input.questionCount,
      difficulty: input.difficulty,
      language,
      subjectName,
      topicName,
      studentContext,
    });

    await AIUsageModel.create({
      userId,
      feature: 'quiz_tests',
      provider: provider.providerName,
      modelName: provider.modelName,
      inputTokens: generated.usage?.inputTokens,
      outputTokens: generated.usage?.outputTokens,
      latencyMs: Date.now() - startedAt,
      status: 'success',
    });

    const quiz = await QuizModel.create({
      userId,
      title: generated.title,
      subjectName,
      topicName,
      difficulty: input.difficulty,
      language,
      mode: 'practice',
      timeLimitMinutes: input.timeLimitMinutes,
      sourceNoteId: input.noteId,
      questions: generated.questions,
    });

    return { quiz: toPublicQuizDto(quiz) };
  } catch (err) {
    const apiErr = err instanceof ApiError ? err : null;
    await AIUsageModel.create({
      userId,
      feature: 'quiz_tests',
      provider: provider.providerName,
      modelName: provider.modelName,
      latencyMs: Date.now() - startedAt,
      status: apiErr?.code === 'AI_TIMEOUT' ? 'timeout' : 'error',
      errorCategory: apiErr?.code ?? 'AI_PROVIDER_ERROR',
    });
    throw err;
  }
}

export async function listUserQuizzes(userId: string, page = 1, limit = 20) {
  const skip = (page - 1) * limit;
  const [quizzes, total] = await Promise.all([
    QuizModel.find({ userId }).sort({ createdAt: -1 }).skip(skip).limit(limit),
    QuizModel.countDocuments({ userId }),
  ]);

  return {
    quizzes: quizzes.map(toPublicQuizDto),
    pagination: { page, limit, total, hasMore: skip + quizzes.length < total },
  };
}

export async function getUserQuiz(userId: string, quizId: string) {
  const quiz = await QuizModel.findOne({ _id: quizId, userId });
  if (!quiz) {
    throw new ApiError(404, 'QUIZ_NOT_FOUND', 'Quiz not found');
  }
  return { quiz: toPublicQuizDto(quiz) };
}

export async function submitQuizAttempt(
  userId: string,
  quizId: string,
  input: SubmitQuizInput,
) {
  const quiz = await QuizModel.findOne({ _id: quizId, userId });
  if (!quiz) {
    throw new ApiError(404, 'QUIZ_NOT_FOUND', 'Quiz not found');
  }

  // Idempotent submission check
  const existingAttempt = await QuizAttemptModel.findOne({
    userId,
    idempotencyKey: input.idempotencyKey,
  });
  if (existingAttempt) {
    return {
      result: toGradedResultDto(quiz, existingAttempt),
      deduplicated: true,
      mistakesRecorded: 0,
    };
  }

  const submittedMap = new Map(
    input.answers.map((a) => [a.questionId, a.selectedAnswer]),
  );

  let score = 0;
  const gradedAnswers = quiz.questions.map((q) => {
    const selected = submittedMap.get(String(q._id)) ?? '';
    const isCorrect = selected.trim() === q.correctAnswer.trim();
    if (isCorrect) score += 1;
    return {
      questionId: q._id,
      selectedAnswer: selected || '(Unanswered)',
      isCorrect,
    };
  });

  const attempt = await QuizAttemptModel.create({
    quizId: quiz._id,
    userId,
    answers: gradedAnswers,
    score,
    maxScore: quiz.questions.length,
    durationSeconds: input.durationSeconds,
    startedAt: input.startedAt ? new Date(input.startedAt) : new Date(),
    submittedAt: new Date(),
    idempotencyKey: input.idempotencyKey,
  });

  // Automatically record incorrect answers into Mistake Bank
  let mistakesRecorded = 0;
  for (const q of quiz.questions) {
    const graded = gradedAnswers.find((a) => String(a.questionId) === String(q._id));
    if (!graded || graded.isCorrect) continue;

    const existingMistake = await MistakeModel.findOne({
      userId,
      questionSnapshot: q.prompt,
      correctAnswer: q.correctAnswer,
    });

    if (existingMistake) {
      existingMistake.repeatCount += 1;
      existingMistake.studentAnswer = graded.selectedAnswer;
      existingMistake.reviewStatus = 'needs_review';
      existingMistake.attemptId = attempt._id as typeof existingMistake.attemptId;
      await existingMistake.save();
    } else {
      await MistakeModel.create({
        userId,
        attemptId: attempt._id,
        questionId: q._id,
        subjectName: quiz.subjectName,
        topicName: quiz.topicName,
        difficulty: quiz.difficulty,
        questionSnapshot: q.prompt,
        options: q.options,
        studentAnswer: graded.selectedAnswer,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        reviewStatus: 'needs_review',
        repeatCount: 1,
      });
    }
    mistakesRecorded += 1;
  }

  return {
    result: toGradedResultDto(quiz, attempt),
    mistakesRecorded,
  };
}

export async function listQuizAttempts(userId: string, page = 1, limit = 20) {
  const skip = (page - 1) * limit;
  const [attempts, total] = await Promise.all([
    QuizAttemptModel.find({ userId }).sort({ submittedAt: -1 }).skip(skip).limit(limit),
    QuizAttemptModel.countDocuments({ userId }),
  ]);

  const quizIds = Array.from(new Set(attempts.map((a) => String(a.quizId))));
  const quizzes = await QuizModel.find({ _id: { $in: quizIds }, userId });
  const quizMap = new Map(quizzes.map((q) => [String(q._id), q]));

  const history = attempts.map((a) => {
    const q = quizMap.get(String(a.quizId));
    return {
      attemptId: String(a._id),
      quizId: String(a.quizId),
      title: q?.title ?? 'Practice Quiz',
      subjectName: q?.subjectName,
      topicName: q?.topicName,
      difficulty: q?.difficulty,
      score: a.score,
      maxScore: a.maxScore,
      percentage: a.maxScore > 0 ? Math.round((a.score / a.maxScore) * 100) : 0,
      submittedAt: a.submittedAt,
    };
  });

  // Aggregate subject performance from real attempts
  const subjectStats = new Map<string, { subject: string; attempts: number; totalScore: number; totalMax: number }>();
  for (const item of history) {
    const key = item.subjectName || 'General';
    const curr = subjectStats.get(key) ?? { subject: key, attempts: 0, totalScore: 0, totalMax: 0 };
    curr.attempts += 1;
    curr.totalScore += item.score;
    curr.totalMax += item.maxScore;
    subjectStats.set(key, curr);
  }

  return {
    attempts: history,
    subjectPerformance: Array.from(subjectStats.values()).map((s) => ({
      ...s,
      accuracyPct: s.totalMax > 0 ? Math.round((s.totalScore / s.totalMax) * 100) : 0,
    })),
    pagination: { page, limit, total, hasMore: skip + attempts.length < total },
  };
}
