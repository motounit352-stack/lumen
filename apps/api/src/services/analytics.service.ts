import {
  FlashcardModel,
  MistakeModel,
  NoteModel,
  QuizAttemptModel,
  QuizModel,
  RevisionItemModel,
  StudentProfileModel,
  StudyPlanModel,
  StudySessionModel,
} from '../models/index.js';
import { toIsoDateString, toTaskDto } from './planner.service.js';
import { getRevisionCenterQueue } from './revision.service.js';

/**
 * Computes consecutive active study days ending today (or yesterday) strictly from
 * recorded Focus sessions, submitted Quiz attempts, and completed Study tasks.
 */
export function computeRealStudyStreak(activeIsoDates: Set<string>, todayIso: string): number {
  if (activeIsoDates.size === 0) return 0;

  let cursor = new Date(`${todayIso}T00:00:00.000Z`);
  if (!activeIsoDates.has(toIsoDateString(cursor))) {
    cursor = new Date(cursor.getTime() - 24 * 60 * 60 * 1000);
    if (!activeIsoDates.has(toIsoDateString(cursor))) {
      return 0;
    }
  }

  let streak = 0;
  while (activeIsoDates.has(toIsoDateString(cursor))) {
    streak += 1;
    cursor = new Date(cursor.getTime() - 24 * 60 * 60 * 1000);
  }
  return streak;
}

export async function getProgressAnalytics(userId: string, days = 30) {
  const cutoffMs = Date.now() - days * 24 * 60 * 60 * 1000;
  const cutoffDate = new Date(cutoffMs);
  const todayIso = toIsoDateString(new Date());

  const [sessions, plan, attempts, flashcards, mistakes, revisedItems] = await Promise.all([
    StudySessionModel.find({ userId, completed: true, endedAt: { $gte: cutoffDate } }),
    StudyPlanModel.findOne({ userId, status: 'active' }),
    QuizAttemptModel.find({ userId, submittedAt: { $gte: cutoffDate } }),
    FlashcardModel.find({ userId }),
    MistakeModel.find({ userId }),
    RevisionItemModel.find({ userId, status: 'revised', revisedAt: { $gte: cutoffDate } }),
  ]);

  const totalStudyMinutes = Math.round(
    sessions.reduce((sum, s) => sum + s.actualDurationSec, 0) / 60,
  );

  const tasks = plan?.tasks ?? [];
  const completedTasks = tasks.filter(
    (t) => t.status === 'completed' && (!t.completedAt || new Date(t.completedAt) >= cutoffDate),
  ).length;
  const totalTasks = tasks.length;

  // Real quiz performance + subject accuracy
  const quizIds = Array.from(new Set(attempts.map((a) => String(a.quizId))));
  const quizzes = quizIds.length > 0 ? await QuizModel.find({ _id: { $in: quizIds }, userId }) : [];
  const quizMap = new Map(quizzes.map((q) => [String(q._id), q]));

  let totalScore = 0;
  let totalMax = 0;
  const subjectStats = new Map<string, { subject: string; attempts: number; score: number; max: number }>();

  for (const a of attempts) {
    totalScore += a.score;
    totalMax += a.maxScore;
    const q = quizMap.get(String(a.quizId));
    const sub = q?.subjectName || 'General';
    const curr = subjectStats.get(sub) ?? { subject: sub, attempts: 0, score: 0, max: 0 };
    curr.attempts += 1;
    curr.score += a.score;
    curr.max += a.maxScore;
    subjectStats.set(sub, curr);
  }

  const quizAccuracyPct = totalMax > 0 ? Math.round((totalScore / totalMax) * 100) : null;

  // Flashcard progress
  const knownCards = flashcards.filter((c) => c.reviewStatus === 'reviewed').length;
  const learningCards = flashcards.filter((c) => c.reviewStatus === 'learning').length;
  const newCards = flashcards.filter((c) => c.reviewStatus === 'new').length;

  // Mistake reduction (only meaningful when mistakes exist)
  const resolvedMistakes = mistakes.filter((m) => m.reviewStatus === 'resolved').length;
  const openMistakes = mistakes.filter((m) => m.reviewStatus === 'needs_review').length;

  // Study streak from real activity dates
  const activeDates = new Set<string>();
  for (const s of sessions) activeDates.add(toIsoDateString(new Date(s.endedAt)));
  for (const a of attempts) activeDates.add(toIsoDateString(new Date(a.submittedAt)));
  for (const t of tasks) {
    if (t.status === 'completed' && t.completedAt) {
      activeDates.add(toIsoDateString(new Date(t.completedAt)));
    }
  }
  const studyStreakDays = computeRealStudyStreak(activeDates, todayIso);

  return {
    rangeDays: days,
    studyTimeMinutes: totalStudyMinutes,
    focusSessionsCount: sessions.length,
    completedTasksCount: completedTasks,
    totalTasksCount: totalTasks,
    studyStreakDays,
    quizzesCompleted: attempts.length,
    quizAccuracyPct,
    subjectPerformance: Array.from(subjectStats.values()).map((s) => ({
      subject: s.subject,
      attempts: s.attempts,
      accuracyPct: s.max > 0 ? Math.round((s.score / s.max) * 100) : 0,
      sampleQuestions: s.max,
    })),
    flashcards: {
      total: flashcards.length,
      known: knownCards,
      learning: learningCards,
      new: newCards,
    },
    revisionsCompleted: revisedItems.length,
    mistakes: {
      total: mistakes.length,
      resolved: resolvedMistakes,
      open: openMistakes,
      resolutionRatePct:
        mistakes.length >= 3 ? Math.round((resolvedMistakes / mistakes.length) * 100) : null,
    },
  };
}

export async function getDashboardSummary(userId: string) {
  const todayIso = toIsoDateString(new Date());
  const [profile, plan, analytics, revisionQueue, recentNotes, recentAttempts, recentSessions] =
    await Promise.all([
      StudentProfileModel.findOne({ userId }),
      StudyPlanModel.findOne({ userId, status: 'active' }),
      getProgressAnalytics(userId, 30),
      getRevisionCenterQueue(userId),
      NoteModel.find({ userId, archived: false }).sort({ updatedAt: -1 }).limit(3),
      QuizAttemptModel.find({ userId }).sort({ submittedAt: -1 }).limit(3),
      StudySessionModel.find({ userId, completed: true }).sort({ endedAt: -1 }).limit(3),
    ]);

  const allTasks = (plan?.tasks ?? []).map((t) => toTaskDto(t, todayIso));
  const todaysTasks = allTasks.filter((t) => t.scheduledDate === todayIso);
  const upcomingExams = (plan?.examDates ?? [])
    .map((e) => {
      const dateIso = toIsoDateString(new Date(e.date));
      const daysLeft = Math.ceil(
        (new Date(`${dateIso}T00:00:00.000Z`).getTime() -
          new Date(`${todayIso}T00:00:00.000Z`).getTime()) /
          (24 * 60 * 60 * 1000),
      );
      return { label: e.label, date: dateIso, daysLeft };
    })
    .filter((e) => e.daysLeft >= 0)
    .sort((a, b) => a.daysLeft - b.daysLeft);

  const recentActivity = [
    ...recentNotes.map((n) => ({
      id: `note_${String(n._id)}`,
      title: `Note: ${n.title}`,
      module: 'Smart Notes',
      path: '/smart-notes',
      timestamp: n.updatedAt,
    })),
    ...recentAttempts.map((a) => ({
      id: `quiz_${String(a._id)}`,
      title: `Quiz Attempt (${a.score}/${a.maxScore})`,
      module: 'Quiz & Tests',
      path: '/quiz-tests',
      timestamp: a.submittedAt,
    })),
    ...recentSessions.map((s) => ({
      id: `focus_${String(s._id)}`,
      title: `Focus Session (${Math.round(s.actualDurationSec / 60)}m${s.subjectName ? ` • ${s.subjectName}` : ''})`,
      module: 'Focus Room',
      path: '/focus-room',
      timestamp: s.endedAt,
    })),
  ]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 6);

  return {
    subjects: profile?.subjects ?? [],
    todaysTasks,
    upcomingExams,
    revisionDueToday: revisionQueue.today.length + revisionQueue.overdue.length,
    studyStreakDays: analytics.studyStreakDays,
    focusSummary: {
      totalMinutes30d: analytics.studyTimeMinutes,
      sessionsCount30d: analytics.focusSessionsCount,
    },
    learningProgress: {
      quizAccuracyPct: analytics.quizAccuracyPct,
      quizzesCompleted: analytics.quizzesCompleted,
      openMistakes: analytics.mistakes.open,
      knownFlashcards: analytics.flashcards.known,
      totalFlashcards: analytics.flashcards.total,
    },
    recentActivity,
  };
}
