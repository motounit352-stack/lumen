import { randomUUID } from 'node:crypto';
import { getAIProvider } from '../ai/index.js';
import type { StudentAIContext } from '../ai/types.js';
import {
  AIUsageModel,
  FlashcardModel,
  NoteModel,
  StudentProfileModel,
  type IFlashcard,
} from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { getDailyUsageSummary } from './doubt.service.js';
import type {
  AddFlashcardInput,
  CreateFlashcardSetInput,
  GenerateFlashcardsInput,
  UpdateFlashcardInput,
} from '../validators/flashcard.validator.js';

export type ConfidenceRating = 'again' | 'hard' | 'good' | 'easy';

/**
 * Basic deterministic Spaced-Repetition Scheduler (Phase 5 baseline).
 * - again -> reset interval to 0 days (due immediately for re-study), status: 'learning'
 * - hard  -> max(1, round(prevInterval * 1.2)) days, status: 'learning'
 * - good  -> prevInterval === 0 ? 1 : round(prevInterval * 2) days, status: 'reviewed'
 * - easy  -> prevInterval === 0 ? 3 : round(prevInterval * 2.5) days, status: 'reviewed'
 */
export function computeNextReview(
  currentIntervalDays: number,
  confidence: ConfidenceRating,
  now = new Date(),
): {
  nextIntervalDays: number;
  nextDueAt: Date;
  reviewStatus: 'learning' | 'reviewed';
} {
  let nextIntervalDays = 0;
  let reviewStatus: 'learning' | 'reviewed' = 'learning';

  if (confidence === 'again') {
    nextIntervalDays = 0;
    reviewStatus = 'learning';
  } else if (confidence === 'hard') {
    nextIntervalDays = currentIntervalDays <= 0 ? 1 : Math.max(1, Math.round(currentIntervalDays * 1.2));
    reviewStatus = 'learning';
  } else if (confidence === 'good') {
    nextIntervalDays = currentIntervalDays <= 0 ? 1 : Math.max(2, Math.round(currentIntervalDays * 2));
    reviewStatus = 'reviewed';
  } else {
    nextIntervalDays = currentIntervalDays <= 0 ? 3 : Math.max(4, Math.round(currentIntervalDays * 2.5));
    reviewStatus = 'reviewed';
  }

  const nextDueAt = new Date(now.getTime() + nextIntervalDays * 24 * 60 * 60 * 1000);
  return { nextIntervalDays, nextDueAt, reviewStatus };
}

export function toFlashcardDto(card: IFlashcard) {
  return {
    id: String(card._id),
    setId: card.setId,
    setTitle: card.setTitle,
    subjectName: card.subjectName,
    topicName: card.topicName,
    sourceNoteId: card.sourceNoteId ? String(card.sourceNoteId) : undefined,
    front: card.front,
    back: card.back,
    reviewStatus: card.reviewStatus,
    lastConfidence: card.lastConfidence,
    reviewCount: card.reviewCount,
    intervalDays: card.intervalDays,
    lastReviewedAt: card.lastReviewedAt,
    dueAt: card.dueAt,
    createdAt: card.createdAt,
  };
}

export async function listFlashcardDecks(userId: string) {
  const cards = await FlashcardModel.find({ userId }).sort({ createdAt: -1 });
  const now = new Date();
  const deckMap = new Map<
    string,
    {
      setId: string;
      setTitle: string;
      subjectName?: string;
      topicName?: string;
      totalCards: number;
      dueCards: number;
      knownCards: number;
      difficultCards: number;
      cards: ReturnType<typeof toFlashcardDto>[];
    }
  >();

  for (const card of cards) {
    const dto = toFlashcardDto(card);
    const existing = deckMap.get(card.setId);
    const isDue = !card.dueAt || card.dueAt <= now;
    const isKnown = card.reviewStatus === 'reviewed';
    const isDifficult = card.lastConfidence === 'again' || card.lastConfidence === 'hard';

    if (!existing) {
      deckMap.set(card.setId, {
        setId: card.setId,
        setTitle: card.setTitle,
        subjectName: card.subjectName,
        topicName: card.topicName,
        totalCards: 1,
        dueCards: isDue ? 1 : 0,
        knownCards: isKnown ? 1 : 0,
        difficultCards: isDifficult ? 1 : 0,
        cards: [dto],
      });
    } else {
      existing.totalCards += 1;
      if (isDue) existing.dueCards += 1;
      if (isKnown) existing.knownCards += 1;
      if (isDifficult) existing.difficultCards += 1;
      existing.cards.push(dto);
    }
  }

  return { decks: Array.from(deckMap.values()) };
}

export async function createFlashcardSet(userId: string, input: CreateFlashcardSetInput) {
  const setId = `deck_${randomUUID()}`;
  const now = new Date();

  const docs = await FlashcardModel.insertMany(
    input.cards.map((card) => ({
      userId,
      setId,
      setTitle: input.setTitle,
      subjectName: input.subjectName,
      topicName: input.topicName,
      sourceNoteId: input.sourceNoteId,
      front: card.front,
      back: card.back,
      reviewStatus: 'new',
      reviewCount: 0,
      intervalDays: 0,
      dueAt: now,
    })),
  );

  return {
    setId,
    setTitle: input.setTitle,
    cards: docs.map((d) => toFlashcardDto(d as unknown as IFlashcard)),
  };
}

export async function addFlashcardToSet(userId: string, input: AddFlashcardInput) {
  const card = await FlashcardModel.create({
    userId,
    setId: input.setId,
    setTitle: input.setTitle,
    subjectName: input.subjectName,
    topicName: input.topicName,
    front: input.front,
    back: input.back,
    reviewStatus: 'new',
    reviewCount: 0,
    intervalDays: 0,
    dueAt: new Date(),
  });
  return toFlashcardDto(card);
}

export async function updateFlashcard(
  userId: string,
  cardId: string,
  input: UpdateFlashcardInput,
) {
  const card = await FlashcardModel.findOneAndUpdate(
    { _id: cardId, userId },
    { $set: input },
    { new: true, runValidators: true },
  );
  if (!card) {
    throw new ApiError(404, 'FLASHCARD_NOT_FOUND', 'Flashcard not found');
  }
  return toFlashcardDto(card);
}

export async function deleteFlashcard(userId: string, cardId: string) {
  const deleted = await FlashcardModel.findOneAndDelete({ _id: cardId, userId });
  if (!deleted) {
    throw new ApiError(404, 'FLASHCARD_NOT_FOUND', 'Flashcard not found');
  }
  return { deleted: true };
}

export async function recordFlashcardReview(
  userId: string,
  cardId: string,
  confidence: ConfidenceRating,
) {
  const card = await FlashcardModel.findOne({ _id: cardId, userId });
  if (!card) {
    throw new ApiError(404, 'FLASHCARD_NOT_FOUND', 'Flashcard not found');
  }

  const now = new Date();
  const schedule = computeNextReview(card.intervalDays ?? 0, confidence, now);

  card.lastConfidence = confidence;
  card.reviewCount += 1;
  card.intervalDays = schedule.nextIntervalDays;
  card.reviewStatus = schedule.reviewStatus;
  card.lastReviewedAt = now;
  card.dueAt = schedule.nextDueAt;
  await card.save();

  return toFlashcardDto(card);
}

export async function generateFlashcardDrafts(
  userId: string,
  tier: 'free' | 'premium',
  input: GenerateFlashcardsInput,
) {
  let sourceText = input.sourceText ?? '';
  let subjectName = input.subjectName;
  let topicName = input.topicName;

  if (input.noteId) {
    const note = await NoteModel.findOne({ _id: input.noteId, userId });
    if (!note) {
      throw new ApiError(404, 'NOTE_NOT_FOUND', 'Source note not found');
    }
    sourceText = `${note.title}\n\n${note.content}`;
    subjectName = subjectName ?? note.subjectName;
    topicName = topicName ?? note.topicName;
  }

  if (sourceText.trim().length < 2) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Provide source text, topic, or a valid noteId');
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
    const generated = await provider.generateFlashcards({
      sourceText,
      count: input.count,
      language,
      subjectName,
      topicName,
      studentContext,
    });

    await AIUsageModel.create({
      userId,
      feature: 'flashcards',
      provider: provider.providerName,
      modelName: provider.modelName,
      inputTokens: generated.usage?.inputTokens,
      outputTokens: generated.usage?.outputTokens,
      latencyMs: Date.now() - startedAt,
      status: 'success',
    });

    return {
      draft: {
        setTitle: generated.setTitle,
        subjectName,
        topicName,
        sourceNoteId: input.noteId,
        cards: generated.cards,
      },
    };
  } catch (err) {
    const apiErr = err instanceof ApiError ? err : null;
    await AIUsageModel.create({
      userId,
      feature: 'flashcards',
      provider: provider.providerName,
      modelName: provider.modelName,
      latencyMs: Date.now() - startedAt,
      status: apiErr?.code === 'AI_TIMEOUT' ? 'timeout' : 'error',
      errorCategory: apiErr?.code ?? 'AI_PROVIDER_ERROR',
    });
    throw err;
  }
}
