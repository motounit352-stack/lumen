import { getAIProvider } from '../ai/index.js';
import type { StudentAIContext } from '../ai/types.js';
import { env } from '../config/env.js';
import {
  AIUsageModel,
  ConversationModel,
  MessageModel,
  StudentProfileModel,
  type IConversation,
  type IMessage,
} from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import type {
  CreateConversationInput,
  RenameConversationInput,
  SendDoubtMessageInput,
} from '../validators/doubt.validator.js';

function startOfTodayUtc(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

function deriveTitleFromQuestion(question: string): string {
  const cleaned = question.replace(/\s+/g, ' ').trim();
  return cleaned.length > 65 ? `${cleaned.slice(0, 62)}...` : cleaned;
}

export function toConversationDto(conv: IConversation) {
  return {
    id: String(conv._id),
    title: conv.title,
    subjectName: conv.subjectName,
    topicName: conv.topicName,
    language: conv.language,
    explanationFormat: conv.explanationFormat,
    lastMessageAt: conv.lastMessageAt,
    createdAt: conv.createdAt,
  };
}

export function toMessageDto(msg: IMessage) {
  return {
    id: String(msg._id),
    conversationId: String(msg.conversationId),
    role: msg.role,
    content: msg.content,
    status: msg.status,
    explanationFormat: msg.explanationFormat,
    structuredBlocks: msg.structuredBlocks,
    suggestedFollowUps: msg.suggestedFollowUps ?? [],
    provenanceTag: msg.provenanceTag,
    createdAt: msg.createdAt,
  };
}

export async function listUserConversations(userId: string, page: number, limit: number) {
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    ConversationModel.find({ userId })
      .sort({ lastMessageAt: -1 })
      .skip(skip)
      .limit(limit),
    ConversationModel.countDocuments({ userId }),
  ]);

  return {
    conversations: items.map(toConversationDto),
    pagination: {
      page,
      limit,
      total,
      hasMore: skip + items.length < total,
    },
  };
}

export async function createUserConversation(userId: string, input: CreateConversationInput) {
  const profile = await StudentProfileModel.findOne({ userId });

  const conv = await ConversationModel.create({
    userId,
    title: input.title ?? 'New Doubt',
    subjectName: input.subjectName,
    topicName: input.topicName,
    language: input.language ?? profile?.preferredLanguage ?? 'english',
    explanationFormat: input.explanationFormat ?? 'step_by_step',
    lastMessageAt: new Date(),
  });

  return toConversationDto(conv);
}

export async function getConversationWithMessages(
  userId: string,
  conversationId: string,
  limit = 50,
) {
  const conv = await ConversationModel.findOne({ _id: conversationId, userId });
  if (!conv) {
    throw new ApiError(404, 'CONVERSATION_NOT_FOUND', 'Conversation not found');
  }

  const messages = await MessageModel.find({ conversationId: conv._id, userId })
    .sort({ createdAt: 1 })
    .limit(limit);

  return {
    conversation: toConversationDto(conv),
    messages: messages.map(toMessageDto),
  };
}

export async function renameUserConversation(
  userId: string,
  conversationId: string,
  input: RenameConversationInput,
) {
  const conv = await ConversationModel.findOneAndUpdate(
    { _id: conversationId, userId },
    { $set: { title: input.title } },
    { new: true },
  );

  if (!conv) {
    throw new ApiError(404, 'CONVERSATION_NOT_FOUND', 'Conversation not found');
  }

  return toConversationDto(conv);
}

export async function deleteUserConversation(userId: string, conversationId: string) {
  const conv = await ConversationModel.findOneAndDelete({ _id: conversationId, userId });
  if (!conv) {
    throw new ApiError(404, 'CONVERSATION_NOT_FOUND', 'Conversation not found');
  }

  await MessageModel.deleteMany({ conversationId: conv._id, userId });
  return { deleted: true };
}

export async function getDailyUsageSummary(
  userId: string,
  tier: 'free' | 'premium',
) {
  const dailyLimit =
    tier === 'premium' ? env.AI_DAILY_PREMIUM_LIMIT : env.AI_DAILY_FREE_LIMIT;
  const usedToday = await AIUsageModel.countDocuments({
    userId,
    createdAt: { $gte: startOfTodayUtc() },
    status: 'success',
  });

  return {
    usedToday,
    dailyLimit,
    remainingToday: Math.max(0, dailyLimit - usedToday),
    tier,
  };
}

export async function sendDoubtAndGetExplanation(
  userId: string,
  tier: 'free' | 'premium',
  conversationId: string,
  input: SendDoubtMessageInput,
) {
  const conv = await ConversationModel.findOne({ _id: conversationId, userId });
  if (!conv) {
    throw new ApiError(404, 'CONVERSATION_NOT_FOUND', 'Conversation not found');
  }

  // Idempotency check so retries never create duplicate user messages
  if (input.idempotencyKey) {
    const existingUserMsg = await MessageModel.findOne({
      userId,
      idempotencyKey: input.idempotencyKey,
    });
    if (existingUserMsg) {
      const messages = await MessageModel.find({ conversationId: conv._id, userId }).sort({
        createdAt: 1,
      });
      return {
        conversation: toConversationDto(conv),
        userMessage: toMessageDto(existingUserMsg),
        assistantMessage:
          messages.length > 0 && messages[messages.length - 1].role === 'assistant'
            ? toMessageDto(messages[messages.length - 1])
            : null,
        deduplicated: true,
      };
    }
  }

  // Check daily AI quota
  const usageSummary = await getDailyUsageSummary(userId, tier);
  if (usageSummary.remainingToday <= 0) {
    await AIUsageModel.create({
      userId,
      feature: 'doubt_box',
      provider: getAIProvider().providerName,
      modelName: getAIProvider().modelName,
      latencyMs: 0,
      status: 'rate_limited',
      errorCategory: 'DAILY_QUOTA_EXCEEDED',
    });
    throw new ApiError(
      429,
      'DAILY_QUOTA_EXCEEDED',
      `You have reached your daily limit of ${usageSummary.dailyLimit} AI explanations. Please try again tomorrow.`,
    );
  }

  const profile = await StudentProfileModel.findOne({ userId });
  const priorMessages = await MessageModel.find({
    conversationId: conv._id,
    userId,
    status: 'completed',
  })
    .sort({ createdAt: 1 })
    .limit(20);

  const language = input.language ?? conv.language ?? profile?.preferredLanguage ?? 'english';
  const explanationFormat = input.explanationFormat ?? conv.explanationFormat ?? 'step_by_step';
  const subjectName = input.subjectName ?? conv.subjectName;
  const topicName = input.topicName ?? conv.topicName;

  // Update conversation title on first message if still default
  if (priorMessages.length === 0 && conv.title === 'New Doubt') {
    conv.title = deriveTitleFromQuestion(input.question);
  }
  conv.language = language;
  conv.explanationFormat = explanationFormat;
  if (subjectName) conv.subjectName = subjectName;
  if (topicName) conv.topicName = topicName;
  conv.lastMessageAt = new Date();
  await conv.save();

  const userMessage = await MessageModel.create({
    conversationId: conv._id,
    userId,
    role: 'user',
    content: input.question,
    status: 'completed',
    provenanceTag: 'user_input',
    idempotencyKey: input.idempotencyKey,
  });

  const studentContext: StudentAIContext = {
    educationLevel: profile?.educationLevel,
    boardOrCurriculum: profile?.boardOrCurriculum,
    boardLabel: profile?.boardLabel,
    gradeOrCourse: profile?.gradeOrCourse,
    semester: profile?.semester,
    subjects: profile?.subjects,
    preferredLanguage: profile?.preferredLanguage,
    explanationMode: profile?.explanationMode,
  };

  const provider = getAIProvider();
  const startedAt = Date.now();

  try {
    const aiResult = await provider.generateDoubtExplanation({
      question: input.question,
      history: priorMessages.map((m) => ({ role: m.role, content: m.content })),
      studentContext,
      language,
      explanationFormat,
      subjectName,
      topicName,
    });

    const latencyMs = Date.now() - startedAt;

    // Record usage strictly with provider-returned token counts (never invent)
    await AIUsageModel.create({
      userId,
      feature: 'doubt_box',
      provider: provider.providerName,
      modelName: provider.modelName,
      inputTokens: aiResult.usage?.inputTokens,
      outputTokens: aiResult.usage?.outputTokens,
      latencyMs,
      status: 'success',
    });

    const assistantMessage = await MessageModel.create({
      conversationId: conv._id,
      userId,
      role: 'assistant',
      content: aiResult.content,
      status: 'completed',
      explanationFormat,
      structuredBlocks: aiResult.structuredBlocks,
      suggestedFollowUps: aiResult.suggestedFollowUps,
      provenanceTag: aiResult.provenanceTag,
    });

    return {
      conversation: toConversationDto(conv),
      userMessage: toMessageDto(userMessage),
      assistantMessage: toMessageDto(assistantMessage),
      usage: {
        usedToday: usageSummary.usedToday + 1,
        dailyLimit: usageSummary.dailyLimit,
        remainingToday: Math.max(0, usageSummary.remainingToday - 1),
      },
    };
  } catch (err) {
    const latencyMs = Date.now() - startedAt;
    const apiErr = err instanceof ApiError ? err : null;
    const status =
      apiErr?.code === 'AI_TIMEOUT'
        ? 'timeout'
        : apiErr?.code === 'AI_RATE_LIMITED'
          ? 'rate_limited'
          : 'error';

    await AIUsageModel.create({
      userId,
      feature: 'doubt_box',
      provider: provider.providerName,
      modelName: provider.modelName,
      latencyMs,
      status,
      errorCategory: apiErr?.code ?? 'AI_PROVIDER_ERROR',
    });

    throw err;
  }
}
