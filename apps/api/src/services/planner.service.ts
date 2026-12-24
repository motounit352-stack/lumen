import { getAIProvider } from '../ai/index.js';
import type { StudentAIContext } from '../ai/types.js';
import {
  AIUsageModel,
  StudentProfileModel,
  StudyPlanModel,
  type IStudyPlan,
  type IStudyTaskItem,
} from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { getDailyUsageSummary } from './doubt.service.js';
import type {
  ConfirmDraftInput,
  CreateTaskInput,
  GeneratePlanInput,
  UpdateExamsInput,
  UpdateTaskInput,
} from '../validators/planner.validator.js';

/**
 * Formats a Date into canonical UTC YYYY-MM-DD so calendar days stay consistent across timezones.
 */
export function toIsoDateString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function parseUtcDate(isoDate: string): Date {
  return new Date(`${isoDate}T00:00:00.000Z`);
}

function deriveEffectiveStatus(task: IStudyTaskItem, todayIso: string): 'pending' | 'completed' | 'overdue' {
  if (task.status === 'completed') return 'completed';
  const taskIso = toIsoDateString(new Date(task.scheduledDate));
  return taskIso < todayIso ? 'overdue' : 'pending';
}

export function toTaskDto(task: IStudyTaskItem, todayIso = toIsoDateString(new Date())) {
  return {
    id: String(task._id),
    title: task.title,
    subjectName: task.subjectName,
    topicName: task.topicName,
    scheduledDate: toIsoDateString(new Date(task.scheduledDate)),
    startTime: task.startTime,
    endTime: task.endTime,
    durationMin: task.durationMin,
    priority: task.priority,
    status: deriveEffectiveStatus(task, todayIso),
    source: task.source,
    completedAt: task.completedAt,
  };
}

async function getOrCreateActivePlan(userId: string): Promise<IStudyPlan> {
  let plan = await StudyPlanModel.findOne({ userId, status: 'active' });
  if (!plan) {
    plan = await StudyPlanModel.create({
      userId,
      title: 'My Study Plan',
      examDates: [],
      dailyAvailableMinutes: 120,
      preferredStudyDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      tasks: [],
      status: 'active',
    });
  }
  return plan;
}

export async function getStudyPlan(
  userId: string,
  filters?: { subjectName?: string; status?: string; from?: string; to?: string },
) {
  const plan = await getOrCreateActivePlan(userId);
  const todayIso = toIsoDateString(new Date());

  let tasks = plan.tasks.map((t) => toTaskDto(t, todayIso));
  if (filters?.subjectName) {
    tasks = tasks.filter((t) => t.subjectName === filters.subjectName);
  }
  if (filters?.status) {
    tasks = tasks.filter((t) => t.status === filters.status);
  }
  if (filters?.from) {
    tasks = tasks.filter((t) => t.scheduledDate >= filters.from!);
  }
  if (filters?.to) {
    tasks = tasks.filter((t) => t.scheduledDate <= filters.to!);
  }

  tasks.sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));

  return {
    plan: {
      id: String(plan._id),
      title: plan.title,
      dailyAvailableMinutes: plan.dailyAvailableMinutes,
      preferredStudyDays: plan.preferredStudyDays ?? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      examDates: plan.examDates.map((e) => ({
        label: e.label,
        date: toIsoDateString(new Date(e.date)),
      })),
      tasks,
    },
  };
}

function hasTimeOverlap(
  existingTasks: IStudyTaskItem[],
  targetDateIso: string,
  startTime?: string,
  endTime?: string,
  excludeTaskId?: string,
): boolean {
  if (!startTime || !endTime) return false;
  return existingTasks.some((t) => {
    if (excludeTaskId && String(t._id) === excludeTaskId) return false;
    if (toIsoDateString(new Date(t.scheduledDate)) !== targetDateIso) return false;
    if (!t.startTime || !t.endTime) return false;
    return startTime < t.endTime && endTime > t.startTime;
  });
}

export async function addStudyTask(userId: string, input: CreateTaskInput) {
  const plan = await getOrCreateActivePlan(userId);
  const overlapWarning = hasTimeOverlap(
    plan.tasks,
    input.scheduledDate,
    input.startTime,
    input.endTime,
  );

  plan.tasks.push({
    title: input.title,
    subjectName: input.subjectName,
    topicName: input.topicName,
    scheduledDate: parseUtcDate(input.scheduledDate),
    startTime: input.startTime,
    endTime: input.endTime,
    durationMin: input.durationMin,
    priority: input.priority,
    status: 'pending',
    source: 'manual',
  } as IStudyTaskItem);

  await plan.save();
  const created = plan.tasks[plan.tasks.length - 1];

  return {
    task: toTaskDto(created),
    overlapWarning,
  };
}

export async function updateStudyTask(
  userId: string,
  taskId: string,
  input: UpdateTaskInput,
) {
  const plan = await getOrCreateActivePlan(userId);
  const task = plan.tasks.find((t) => String(t._id) === taskId);
  if (!task) {
    throw new ApiError(404, 'TASK_NOT_FOUND', 'Study task not found');
  }

  if (input.title !== undefined) task.title = input.title;
  if (input.subjectName !== undefined) task.subjectName = input.subjectName;
  if (input.topicName !== undefined) task.topicName = input.topicName;
  if (input.scheduledDate !== undefined) {
    task.scheduledDate = parseUtcDate(input.scheduledDate);
    if (task.status === 'overdue' && input.status === undefined) {
      task.status = 'pending';
    }
  }
  if (input.startTime !== undefined) task.startTime = input.startTime;
  if (input.endTime !== undefined) task.endTime = input.endTime;
  if (input.durationMin !== undefined) task.durationMin = input.durationMin;
  if (input.priority !== undefined) task.priority = input.priority;
  if (input.status !== undefined) {
    task.status = input.status;
    task.completedAt = input.status === 'completed' ? new Date() : undefined;
  }

  const overlapWarning = hasTimeOverlap(
    plan.tasks,
    toIsoDateString(new Date(task.scheduledDate)),
    task.startTime,
    task.endTime,
    taskId,
  );

  await plan.save();
  return { task: toTaskDto(task), overlapWarning };
}

export async function deleteStudyTask(userId: string, taskId: string) {
  const plan = await getOrCreateActivePlan(userId);
  const before = plan.tasks.length;
  plan.tasks = plan.tasks.filter((t) => String(t._id) !== taskId);
  if (plan.tasks.length === before) {
    throw new ApiError(404, 'TASK_NOT_FOUND', 'Study task not found');
  }
  await plan.save();
  return { deleted: true };
}

export async function updatePlanSettingsAndExams(userId: string, input: UpdateExamsInput) {
  const plan = await getOrCreateActivePlan(userId);
  if (input.dailyAvailableMinutes !== undefined) {
    plan.dailyAvailableMinutes = input.dailyAvailableMinutes;
  }
  if (input.preferredStudyDays !== undefined) {
    plan.preferredStudyDays = input.preferredStudyDays;
  }
  if (input.examDates !== undefined) {
    plan.examDates = input.examDates.map((e) => ({
      label: e.label,
      date: parseUtcDate(e.date),
    }));
  }
  await plan.save();
  return getStudyPlan(userId);
}

export async function generateAIPlanDraft(
  userId: string,
  tier: 'free' | 'premium',
  input: GeneratePlanInput,
) {
  const usageSummary = await getDailyUsageSummary(userId, tier);
  if (usageSummary.remainingToday <= 0) {
    throw new ApiError(
      429,
      'DAILY_QUOTA_EXCEEDED',
      `You have reached your daily limit of ${usageSummary.dailyLimit} AI requests.`,
    );
  }

  const [plan, profile] = await Promise.all([
    getOrCreateActivePlan(userId),
    StudentProfileModel.findOne({ userId }),
  ]);

  const studentContext: StudentAIContext = {
    educationLevel: profile?.educationLevel,
    boardOrCurriculum: profile?.boardOrCurriculum,
    gradeOrCourse: profile?.gradeOrCourse,
    subjects: profile?.subjects,
    preferredLanguage: profile?.preferredLanguage,
  };

  const startDateIso = input.startDateIso ?? toIsoDateString(new Date());
  const provider = getAIProvider();
  const startedAt = Date.now();

  try {
    const generated = await provider.generateStudyPlan({
      subjects: input.subjects,
      topicsToComplete: input.topicsToComplete,
      dailyAvailableMinutes: input.dailyAvailableMinutes,
      preferredStudyDays: input.preferredStudyDays,
      examDates: plan.examDates.map((e) => ({
        label: e.label,
        date: toIsoDateString(new Date(e.date)),
      })),
      learningGoals: profile?.learningGoals,
      startDateIso,
      studentContext,
    });

    await AIUsageModel.create({
      userId,
      feature: 'study_planner',
      provider: provider.providerName,
      modelName: provider.modelName,
      inputTokens: generated.usage?.inputTokens,
      outputTokens: generated.usage?.outputTokens,
      latencyMs: Date.now() - startedAt,
      status: 'success',
    });

    return {
      draft: {
        planTitle: generated.planTitle,
        rationale: generated.rationale,
        isAIGenerated: true,
        tasks: generated.tasks,
      },
    };
  } catch (err) {
    const apiErr = err instanceof ApiError ? err : null;
    await AIUsageModel.create({
      userId,
      feature: 'study_planner',
      provider: provider.providerName,
      modelName: provider.modelName,
      latencyMs: Date.now() - startedAt,
      status: apiErr?.code === 'AI_TIMEOUT' ? 'timeout' : 'error',
      errorCategory: apiErr?.code ?? 'AI_PROVIDER_ERROR',
    });
    throw err;
  }
}

export async function confirmAIDraftTasks(userId: string, input: ConfirmDraftInput) {
  const plan = await getOrCreateActivePlan(userId);
  for (const t of input.tasks) {
    plan.tasks.push({
      title: t.title,
      subjectName: t.subjectName,
      topicName: t.topicName,
      scheduledDate: parseUtcDate(t.scheduledDate),
      startTime: t.startTime,
      endTime: t.endTime,
      durationMin: t.durationMin,
      priority: t.priority,
      status: 'pending',
      source: 'ai_confirmed',
    } as IStudyTaskItem);
  }
  await plan.save();
  return getStudyPlan(userId);
}
