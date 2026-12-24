import {
  FlashcardModel,
  MistakeModel,
  QuizAttemptModel,
  QuizModel,
  RevisionItemModel,
  type IRevisionItem,
} from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { parseUtcDate, toIsoDateString } from './planner.service.js';

export interface UnifiedRevisionCandidate {
  id: string;
  sourceType: 'flashcard' | 'mistake' | 'quiz_topic' | 'manual_topic';
  sourceId: string;
  title: string;
  subjectName?: string;
  topicName?: string;
  dueDate: string;
  bucket: 'overdue' | 'today' | 'upcoming';
  reason: string;
  status: 'pending' | 'revised';
}

function classifyBucket(dueIso: string, todayIso: string): 'overdue' | 'today' | 'upcoming' {
  if (dueIso < todayIso) return 'overdue';
  if (dueIso === todayIso) return 'today';
  return 'upcoming';
}

export async function getRevisionCenterQueue(userId: string, subjectFilter?: string) {
  const todayIso = toIsoDateString(new Date());
  const candidates: UnifiedRevisionCandidate[] = [];
  const seenKeys = new Set<string>();

  const [flashcards, mistakes, manualItems, attempts] = await Promise.all([
    FlashcardModel.find({ userId }),
    MistakeModel.find({ userId, reviewStatus: 'needs_review' }).sort({ createdAt: -1 }).limit(30),
    RevisionItemModel.find({ userId, status: 'pending' }).sort({ dueDate: 1 }).limit(50),
    QuizAttemptModel.find({ userId }).sort({ submittedAt: -1 }).limit(20),
  ]);

  // 1. Student-marked & explicitly scheduled revision items
  for (const item of manualItems) {
    const dueIso = toIsoDateString(new Date(item.dueDate));
    const key = `${item.sourceType}:${item.sourceId ?? String(item._id)}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);

    candidates.push({
      id: String(item._id),
      sourceType: item.sourceType,
      sourceId: item.sourceId ?? String(item._id),
      title: item.title,
      subjectName: item.subjectName,
      topicName: item.topicName,
      dueDate: dueIso,
      bucket: classifyBucket(dueIso, todayIso),
      reason:
        item.sourceType === 'manual_topic'
          ? 'Marked by you for revision'
          : 'Scheduled for follow-up revision',
      status: item.status,
    });
  }

  // 2. Due / Overdue Flashcards (avoiding duplicate deck entries)
  for (const card of flashcards) {
    if (!card.dueAt) continue;
    const dueIso = toIsoDateString(new Date(card.dueAt));
    const key = `flashcard:${card.setId}`;
    if (seenKeys.has(key)) continue;

    if (dueIso <= todayIso || card.lastConfidence === 'again' || card.lastConfidence === 'hard') {
      seenKeys.add(key);
      const effectiveDue = card.lastConfidence === 'again' ? todayIso : dueIso;
      candidates.push({
        id: `fc_${card.setId}`,
        sourceType: 'flashcard',
        sourceId: card.setId,
        title: `Flashcards: ${card.setTitle}`,
        subjectName: card.subjectName,
        topicName: card.topicName,
        dueDate: effectiveDue,
        bucket: classifyBucket(effectiveDue, todayIso),
        reason:
          card.lastConfidence === 'again' || card.lastConfidence === 'hard'
            ? 'Marked difficult in recent study session'
            : 'Due by spaced-repetition schedule',
        status: 'pending',
      });
    }
  }

  // 3. Open Mistake Bank entries
  for (const m of mistakes) {
    const key = `mistake:${String(m._id)}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);

    const createdIso = toIsoDateString(new Date(m.createdAt));
    candidates.push({
      id: String(m._id),
      sourceType: 'mistake',
      sourceId: String(m._id),
      title: m.questionSnapshot,
      subjectName: m.subjectName,
      topicName: m.topicName,
      dueDate: createdIso,
      bucket: createdIso < todayIso ? 'overdue' : 'today',
      reason:
        m.repeatCount >= 2
          ? `Repeated mistake (${m.repeatCount} attempts)`
          : 'Incorrect answer in Quiz & Tests',
      status: 'pending',
    });
  }

  // 4. Low-accuracy recent quiz topics (< 70%)
  if (attempts.length > 0) {
    const quizIds = Array.from(new Set(attempts.map((a) => String(a.quizId))));
    const quizzes = await QuizModel.find({ _id: { $in: quizIds }, userId });
    const quizMap = new Map(quizzes.map((q) => [String(q._id), q]));

    for (const attempt of attempts) {
      const pct = attempt.maxScore > 0 ? (attempt.score / attempt.maxScore) * 100 : 100;
      if (pct >= 70) continue;
      const quiz = quizMap.get(String(attempt.quizId));
      if (!quiz) continue;
      const topicLabel = quiz.topicName || quiz.title;
      const key = `quiz_topic:${topicLabel}`;
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);

      candidates.push({
        id: `qt_${String(quiz._id)}`,
        sourceType: 'quiz_topic',
        sourceId: String(quiz._id),
        title: `Revise Quiz Topic: ${topicLabel}`,
        subjectName: quiz.subjectName,
        topicName: quiz.topicName,
        dueDate: todayIso,
        bucket: 'today',
        reason: `Scored ${attempt.score}/${attempt.maxScore} (${Math.round(pct)}%) in quiz`,
        status: 'pending',
      });
    }
  }

  const filtered = subjectFilter
    ? candidates.filter((c) => c.subjectName === subjectFilter)
    : candidates;

  return {
    overdue: filtered.filter((c) => c.bucket === 'overdue'),
    today: filtered.filter((c) => c.bucket === 'today'),
    upcoming: filtered.filter((c) => c.bucket === 'upcoming'),
    totalPending: filtered.length,
  };
}

export async function createRevisionItem(
  userId: string,
  input: {
    title: string;
    subjectName?: string;
    topicName?: string;
    dueDate: string;
    sourceType?: IRevisionItem['sourceType'];
    sourceId?: string;
  },
) {
  // Prevent duplicate pending schedule for same sourceId
  if (input.sourceId) {
    const existing = await RevisionItemModel.findOne({
      userId,
      sourceType: input.sourceType ?? 'manual_topic',
      sourceId: input.sourceId,
      status: 'pending',
    });
    if (existing) {
      existing.dueDate = parseUtcDate(input.dueDate);
      await existing.save();
      return existing;
    }
  }

  return RevisionItemModel.create({
    userId,
    sourceType: input.sourceType ?? 'manual_topic',
    sourceId: input.sourceId,
    title: input.title,
    subjectName: input.subjectName,
    topicName: input.topicName,
    dueDate: parseUtcDate(input.dueDate),
    status: 'pending',
  });
}

export async function markRevisionComplete(userId: string, itemId: string) {
  const item = await RevisionItemModel.findOneAndUpdate(
    { _id: itemId, userId },
    { $set: { status: 'revised', revisedAt: new Date() } },
    { new: true },
  );
  if (!item) {
    throw new ApiError(404, 'REVISION_ITEM_NOT_FOUND', 'Revision item not found');
  }
  return item;
}

export async function rescheduleRevisionItem(
  userId: string,
  itemId: string,
  nextDueDate: string,
) {
  const item = await RevisionItemModel.findOneAndUpdate(
    { _id: itemId, userId },
    { $set: { dueDate: parseUtcDate(nextDueDate), status: 'pending' } },
    { new: true },
  );
  if (!item) {
    throw new ApiError(404, 'REVISION_ITEM_NOT_FOUND', 'Revision item not found');
  }
  return item;
}
