import { getAIProvider } from '../ai/index.js';
import type { StudentAIContext } from '../ai/types.js';
import {
  AIUsageModel,
  NoteModel,
  StudentProfileModel,
  type INote,
} from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { getDailyUsageSummary } from './doubt.service.js';
import type {
  CreateNoteInput,
  GenerateNoteInput,
  UpdateNoteInput,
} from '../validators/note.validator.js';

export function toNoteDto(note: INote) {
  return {
    id: String(note._id),
    title: note.title,
    content: note.content,
    subjectName: note.subjectName,
    topicName: note.topicName,
    folder: note.folder,
    tags: note.tags ?? [],
    pinned: note.pinned,
    favourite: note.favourite,
    archived: note.archived,
    sourceType: note.sourceType,
    sourceReferenceId: note.sourceReferenceId ? String(note.sourceReferenceId) : undefined,
    createdAt: note.createdAt,
    updatedAt: note.updatedAt,
  };
}

export async function listNotes(
  userId: string,
  filters: {
    search?: string;
    subjectName?: string;
    topicName?: string;
    archived?: boolean;
    favourite?: boolean;
    page: number;
    limit: number;
  },
) {
  const query: Record<string, unknown> = { userId };

  if (filters.archived !== undefined) {
    query.archived = filters.archived;
  } else {
    query.archived = false;
  }
  if (filters.favourite !== undefined) {
    query.favourite = filters.favourite;
  }
  if (filters.subjectName) {
    query.subjectName = filters.subjectName;
  }
  if (filters.topicName) {
    query.topicName = filters.topicName;
  }
  if (filters.search) {
    const escaped = filters.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    query.$or = [
      { title: { $regex: escaped, $options: 'i' } },
      { content: { $regex: escaped, $options: 'i' } },
      { tags: { $regex: escaped, $options: 'i' } },
    ];
  }

  const skip = (filters.page - 1) * filters.limit;
  const [notes, total] = await Promise.all([
    NoteModel.find(query)
      .sort({ pinned: -1, updatedAt: -1 })
      .skip(skip)
      .limit(filters.limit),
    NoteModel.countDocuments(query),
  ]);

  return {
    notes: notes.map(toNoteDto),
    pagination: {
      page: filters.page,
      limit: filters.limit,
      total,
      hasMore: skip + notes.length < total,
    },
  };
}

export async function getNoteById(userId: string, noteId: string) {
  const note = await NoteModel.findOne({ _id: noteId, userId });
  if (!note) {
    throw new ApiError(404, 'NOTE_NOT_FOUND', 'Note not found');
  }
  return toNoteDto(note);
}

export async function createNote(userId: string, input: CreateNoteInput) {
  const note = await NoteModel.create({
    userId,
    title: input.title,
    content: input.content,
    subjectName: input.subjectName,
    topicName: input.topicName,
    folder: input.folder,
    tags: input.tags ?? [],
    pinned: input.pinned ?? false,
    favourite: input.favourite ?? false,
    archived: false,
    sourceType: input.sourceType ?? 'manual',
    sourceReferenceId: input.sourceReferenceId,
  });

  return toNoteDto(note);
}

export async function updateNote(userId: string, noteId: string, input: UpdateNoteInput) {
  const note = await NoteModel.findOneAndUpdate(
    { _id: noteId, userId },
    { $set: input },
    { new: true, runValidators: true },
  );

  if (!note) {
    throw new ApiError(404, 'NOTE_NOT_FOUND', 'Note not found');
  }

  return toNoteDto(note);
}

export async function deleteNote(userId: string, noteId: string) {
  const deleted = await NoteModel.findOneAndDelete({ _id: noteId, userId });
  if (!deleted) {
    throw new ApiError(404, 'NOTE_NOT_FOUND', 'Note not found');
  }
  return { deleted: true };
}

export async function generateAINoteDraft(
  userId: string,
  tier: 'free' | 'premium',
  input: GenerateNoteInput,
) {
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
    const generated = await provider.generateStudyNote({
      sourceText: input.sourceText,
      format: input.format,
      language,
      subjectName: input.subjectName,
      topicName: input.topicName,
      studentContext,
    });

    await AIUsageModel.create({
      userId,
      feature: 'smart_notes',
      provider: provider.providerName,
      modelName: provider.modelName,
      inputTokens: generated.usage?.inputTokens,
      outputTokens: generated.usage?.outputTokens,
      latencyMs: Date.now() - startedAt,
      status: 'success',
    });

    return {
      draft: {
        title: generated.title,
        content: generated.content,
        tags: generated.tags,
        subjectName: input.subjectName,
        topicName: input.topicName,
        sourceType: 'ai_generated' as const,
      },
    };
  } catch (err) {
    const apiErr = err instanceof ApiError ? err : null;
    await AIUsageModel.create({
      userId,
      feature: 'smart_notes',
      provider: provider.providerName,
      modelName: provider.modelName,
      latencyMs: Date.now() - startedAt,
      status: apiErr?.code === 'AI_TIMEOUT' ? 'timeout' : 'error',
      errorCategory: apiErr?.code ?? 'AI_PROVIDER_ERROR',
    });
    throw err;
  }
}
