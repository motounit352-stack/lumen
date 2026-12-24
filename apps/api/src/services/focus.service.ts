import { StudySessionModel, type IStudySession } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { toIsoDateString } from './planner.service.js';

export function toStudySessionDto(s: IStudySession) {
  return {
    id: String(s._id),
    subjectName: s.subjectName,
    label: s.label,
    mode: s.mode,
    plannedDurationSec: s.plannedDurationSec,
    actualDurationSec: s.actualDurationSec,
    startedAt: s.startedAt,
    endedAt: s.endedAt,
    completed: s.completed,
  };
}

export async function recordFocusSession(
  userId: string,
  input: {
    subjectName?: string;
    label?: string;
    mode: 'pomodoro' | 'custom';
    plannedDurationSec: number;
    actualDurationSec: number;
    startedAt: string;
    endedAt: string;
    completed: boolean;
  },
) {
  if (!input.completed) {
    throw new ApiError(
      400,
      'INCOMPLETE_SESSION',
      'Only completed focus sessions can be recorded as finished.',
    );
  }

  const session = await StudySessionModel.create({
    userId,
    subjectName: input.subjectName,
    label: input.label,
    mode: input.mode,
    plannedDurationSec: input.plannedDurationSec,
    actualDurationSec: input.actualDurationSec,
    startedAt: new Date(input.startedAt),
    endedAt: new Date(input.endedAt),
    completed: true,
  });

  return toStudySessionDto(session);
}

export async function listFocusSessions(userId: string, page = 1, limit = 20) {
  const skip = (page - 1) * limit;
  const [sessions, allCompleted] = await Promise.all([
    StudySessionModel.find({ userId, completed: true })
      .sort({ endedAt: -1 })
      .skip(skip)
      .limit(limit),
    StudySessionModel.find({ userId, completed: true }),
  ]);

  const todayIso = toIsoDateString(new Date());
  const weekAgoMs = Date.now() - 7 * 24 * 60 * 60 * 1000;

  let todaySeconds = 0;
  let weekSeconds = 0;
  let totalSeconds = 0;

  for (const s of allCompleted) {
    totalSeconds += s.actualDurationSec;
    const endedMs = new Date(s.endedAt).getTime();
    if (toIsoDateString(new Date(s.endedAt)) === todayIso) {
      todaySeconds += s.actualDurationSec;
    }
    if (endedMs >= weekAgoMs) {
      weekSeconds += s.actualDurationSec;
    }
  }

  return {
    sessions: sessions.map(toStudySessionDto),
    summary: {
      todayMinutes: Math.round(todaySeconds / 60),
      weekMinutes: Math.round(weekSeconds / 60),
      totalMinutes: Math.round(totalSeconds / 60),
      totalSessions: allCompleted.length,
    },
  };
}
