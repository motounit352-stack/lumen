import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Flame,
  Info,
  Layers,
  MessageCircleQuestion,
  NotebookPen,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { PageContainer } from '../components/ui/PageContainer';
import { LoadingState } from '../components/ui/StateViews';

interface DashboardTask {
  id: string;
  title: string;
  subjectName?: string;
  durationMin: number;
  priority: 'high' | 'medium' | 'normal';
  status: 'pending' | 'completed' | 'overdue';
}

interface DashboardPayload {
  subjects: string[];
  todaysTasks: DashboardTask[];
  upcomingExams: Array<{ label: string; date: string; daysLeft: number }>;
  revisionDueToday: number;
  studyStreakDays: number;
  focusSummary: {
    totalMinutes30d: number;
    sessionsCount30d: number;
  };
  learningProgress: {
    quizAccuracyPct: number | null;
    quizzesCompleted: number;
    openMistakes: number;
    knownFlashcards: number;
    totalFlashcards: number;
  };
  recentActivity: Array<{
    id: string;
    title: string;
    module: string;
    path: string;
    timestamp: string;
  }>;
}

export function DashboardPage() {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading } = useAuth();
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(false);

  const loadDashboard = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await apiRequest<{ dashboard: DashboardPayload }>('/analytics/dashboard');
      setData(res.dashboard);
    } catch {
      // Keep clean fallback if API is unreachable
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) void loadDashboard();
  }, [user, loadDashboard]);

  const handleToggleTodayTask = async (task: DashboardTask) => {
    const nextStatus = task.status === 'completed' ? 'pending' : 'completed';
    try {
      await apiRequest(`/planner/tasks/${task.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      void loadDashboard();
    } catch {
      // Ignore toggle error
    }
  };

  if (authLoading) {
    return (
      <PageContainer>
        <LoadingState rows={4} />
      </PageContainer>
    );
  }

  const firstName = user?.displayName.split(' ')[0];
  const completedToday = data?.todaysTasks.filter((t) => t.status === 'completed').length ?? 0;
  const totalToday = data?.todaysTasks.length ?? 0;
  const hasAnyActivity =
    Boolean(data) &&
    (totalToday > 0 ||
      (data?.learningProgress.quizzesCompleted ?? 0) > 0 ||
      (data?.focusSummary.sessionsCount30d ?? 0) > 0 ||
      (data?.recentActivity.length ?? 0) > 0 ||
      (data?.revisionDueToday ?? 0) > 0);

  return (
    <PageContainer>
      {!user && (
        <div className="mb-6 flex flex-col gap-3 rounded-[12px] border border-[#C7C4D8] bg-[#EEF2FF]/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5 text-xs sm:text-sm text-[#1E1B4B]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3525CD]" aria-hidden="true" />
            <span>
              Sign in or create a free student account to track real tasks, quizzes, focus
              sessions, and personalized revision.
            </span>
          </div>
          <div className="flex gap-2 shrink-0">
            <Button size="sm" variant="secondary" onClick={() => navigate('/login')}>
              Sign in
            </Button>
            <Button size="sm" onClick={() => navigate('/signup')}>
              Create Account
            </Button>
          </div>
        </div>
      )}

      {/* Welcome Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1B1B24] sm:text-[32px] sm:leading-10">
            {firstName ? `Welcome back, ${firstName}` : 'Welcome to Lumen AI'}
          </h1>
          <p className="mt-1 text-sm text-[#464555]">
            {user && profile
              ? `${profile.gradeOrCourse || profile.educationLevel} • ${profile.boardOrCurriculum} • ${profile.preferredLanguage}`
              : 'Your AI-Powered Learning Companion — Ask, Understand, Create, Practise, Revise, Improve.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="secondary" onClick={() => navigate('/study-planner')}>
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            Study Planner
          </Button>
          <Button onClick={() => navigate('/doubt-box')}>
            <MessageCircleQuestion className="h-4 w-4" aria-hidden="true" />
            Ask Doubt Box
          </Button>
        </div>
      </div>

      {/* Quick Actions Strip */}
      <section aria-label="Quick actions" className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link to="/doubt-box" className="block">
          <Card variant="interactive" padding="sm" className="flex items-center gap-3.5 h-full">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#EEF2FF] text-[#3525CD]">
              <MessageCircleQuestion className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#1B1B24]">Doubt Box</p>
              <p className="text-xs text-[#464555] truncate">Ask in EN / HI / Hinglish</p>
            </div>
          </Card>
        </Link>

        <Link to="/smart-notes" className="block">
          <Card variant="interactive" padding="sm" className="flex items-center gap-3.5 h-full">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#F3E8FF] text-[#712AE2]">
              <NotebookPen className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#1B1B24]">Smart Notes</p>
              <p className="text-xs text-[#464555] truncate">Organize & summarize notes</p>
            </div>
          </Card>
        </Link>

        <Link to="/focus-room" className="block">
          <Card variant="interactive" padding="sm" className="flex items-center gap-3.5 h-full">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#DCFCE7] text-[#15803D]">
              <Clock className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#1B1B24]">Focus Room</p>
              <p className="text-xs text-[#464555] truncate">Pomodoro & timed study</p>
            </div>
          </Card>
        </Link>

        <Link to="/revision-center" className="block">
          <Card variant="interactive" padding="sm" className="flex items-center gap-3.5 h-full">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#FEF3C7] text-[#B45309]">
              <RefreshCw className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#1B1B24]">Revision Center</p>
              <p className="text-xs text-[#464555] truncate">Due cards & mistakes</p>
            </div>
          </Card>
        </Link>
      </section>

      {!user || (loading && !data) ? (
        loading ? (
          <div className="mt-6">
            <LoadingState rows={3} />
          </div>
        ) : (
          <section className="mt-6">
            <Card variant="elevated" padding="lg">
              <Badge tone="primary">Connected Workspace</Badge>
              <h2 className="mt-2.5 text-lg font-semibold text-[#1B1B24]">
                Build your learning loop in 3 steps
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-[#464555]">
                Lumen AI only displays study hours, streaks, quiz accuracy, and revision counts
                backed by your actual recorded activity.
              </p>
              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                <Card variant="recessed" padding="md">
                  <p className="text-xs font-semibold text-[#3525CD]">1. Ask & Understand</p>
                  <p className="mt-1 text-xs text-[#464555]">
                    Ask questions in Doubt Box and save structured explanations to Smart Notes.
                  </p>
                </Card>
                <Card variant="recessed" padding="md">
                  <p className="text-xs font-semibold text-[#3525CD]">2. Practise & Track</p>
                  <p className="mt-1 text-xs text-[#464555]">
                    Generate Flashcards and MCQs; wrong answers enter Mistake Bank automatically.
                  </p>
                </Card>
                <Card variant="recessed" padding="md">
                  <p className="text-xs font-semibold text-[#3525CD]">3. Plan & Focus</p>
                  <p className="mt-1 text-xs text-[#464555]">
                    Schedule tasks in Study Planner, study in Focus Room, and review in Revision Center.
                  </p>
                </Card>
              </div>
            </Card>
          </section>
        )
      ) : (
        <>
          {/* Real Recorded Activity KPI Row */}
          <section aria-label="Study overview" className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card variant="elevated" padding="md">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#464555]">Today&apos;s Tasks</span>
                <CheckCircle2 className="h-4 w-4 text-[#3525CD]" aria-hidden="true" />
              </div>
              <p className="mt-2 font-heading text-2xl font-semibold tabular-nums text-[#1B1B24]">
                {totalToday > 0 ? `${completedToday} / ${totalToday}` : '0 scheduled'}
              </p>
              <p className="mt-1 text-xs text-[#464555]">From Study Planner</p>
            </Card>

            <Card variant="elevated" padding="md">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#464555]">Revision Due</span>
                <RefreshCw className="h-4 w-4 text-[#712AE2]" aria-hidden="true" />
              </div>
              <p className="mt-2 font-heading text-2xl font-semibold tabular-nums text-[#1B1B24]">
                {data?.revisionDueToday ?? 0}
              </p>
              <Link to="/revision-center" className="mt-1 inline-block text-xs text-[#3525CD] hover:underline">
                Open Revision Center
              </Link>
            </Card>

            <Card variant="elevated" padding="md">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#464555]">Study Streak</span>
                <Flame className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
              </div>
              <p className="mt-2 font-heading text-2xl font-semibold tabular-nums text-[#1B1B24]">
                {data?.studyStreakDays ?? 0} day(s)
              </p>
              <p className="mt-1 text-xs text-[#464555]">
                {data?.focusSummary.totalMinutes30d ?? 0} focus mins (30d)
              </p>
            </Card>

            <Card variant="elevated" padding="md">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#464555]">Quiz Accuracy</span>
                <ClipboardCheck className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
              </div>
              <p className="mt-2 font-heading text-2xl font-semibold tabular-nums text-[#1B1B24]">
                {data?.learningProgress.quizAccuracyPct !== null && data?.learningProgress.quizAccuracyPct !== undefined
                  ? `${data.learningProgress.quizAccuracyPct}%`
                  : 'No quizzes yet'}
              </p>
              <p className="mt-1 text-xs text-[#464555]">
                {data?.learningProgress.openMistakes ?? 0} open mistakes
              </p>
            </Card>
          </section>

          {!hasAnyActivity && (
            <Card variant="recessed" padding="md" className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-[#464555]">
                No recorded activity yet. Ask a doubt, add a Study Planner task, or start a Focus Room timer to populate your dashboard.
              </p>
              <Button size="sm" onClick={() => navigate('/doubt-box')}>
                Ask First Doubt
              </Button>
            </Card>
          )}

          {/* Main Asymmetric Grid */}
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <Card variant="elevated" padding="lg">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[#1B1B24]">Today&apos;s Tasks</h2>
                  <Link to="/study-planner" className="text-xs font-medium text-[#3525CD] hover:underline">
                    Full Planner
                  </Link>
                </div>
                {totalToday === 0 ? (
                  <p className="mt-3 text-sm text-[#464555]">
                    No tasks scheduled for today.
                  </p>
                ) : (
                  <ul className="mt-4 space-y-2.5">
                    {data?.todaysTasks.map((task) => (
                      <li key={task.id}>
                        <button
                          type="button"
                          onClick={() => void handleToggleTodayTask(task)}
                          className="flex w-full items-center justify-between gap-3 rounded-[12px] border border-[#E4E1EE] bg-[#F8F8FC] p-3 text-left hover:bg-[#F3F2FA] cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border ${
                                task.status === 'completed'
                                  ? 'border-[#15803D] bg-[#15803D] text-white'
                                  : 'border-[#777587] bg-white'
                              }`}
                            >
                              {task.status === 'completed' && <CheckCircle2 className="h-3.5 w-3.5" />}
                            </span>
                            <div className="min-w-0">
                              <p className={`text-sm font-medium truncate ${task.status === 'completed' ? 'line-through text-[#6E6C7E]' : 'text-[#1B1B24]'}`}>
                                {task.title}
                              </p>
                              <p className="text-xs text-[#464555] tabular-nums">
                                {task.subjectName ? `${task.subjectName} • ` : ''}{task.durationMin}m
                              </p>
                            </div>
                          </div>
                          <Badge tone={task.status === 'completed' ? 'success' : 'neutral'}>
                            {task.status}
                          </Badge>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>

              <Card variant="elevated" padding="lg">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[#1B1B24]">Recent Activity</h2>
                  <Link to="/progress-analytics" className="text-xs font-medium text-[#3525CD] hover:underline">
                    View Analytics
                  </Link>
                </div>
                {!data || data.recentActivity.length === 0 ? (
                  <p className="mt-3 text-sm text-[#464555]">No recent recorded activity yet.</p>
                ) : (
                  <ul className="mt-3 divide-y divide-[#E4E1EE]">
                    {data.recentActivity.map((item) => (
                      <li key={item.id} className="py-2.5 flex items-center justify-between gap-3">
                        <Link to={item.path} className="text-sm font-medium text-[#1B1B24] hover:text-[#3525CD] truncate">
                          {item.title}
                        </Link>
                        <span className="text-xs text-[#6E6C7E] shrink-0">
                          {new Date(item.timestamp).toLocaleDateString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>

            <div className="space-y-6 lg:col-span-5">
              <Card variant="elevated" padding="lg">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[#1B1B24]">Upcoming Exams</h2>
                  <Link to="/study-planner" className="text-xs font-medium text-[#3525CD] hover:underline">
                    Manage
                  </Link>
                </div>
                {!data || data.upcomingExams.length === 0 ? (
                  <p className="mt-3 text-sm text-[#464555]">
                    No exam dates entered yet. Add your exam dates in Study Planner.
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2.5">
                    {data.upcomingExams.map((exam) => (
                      <li key={`${exam.label}-${exam.date}`} className="flex items-center justify-between rounded-[10px] bg-[#F8F8FC] px-3.5 py-2.5 border border-[#E4E1EE]">
                        <div>
                          <p className="text-sm font-medium text-[#1B1B24]">{exam.label}</p>
                          <p className="text-xs text-[#464555] tabular-nums">{exam.date}</p>
                        </div>
                        <Badge tone="warning" className="tabular-nums">{exam.daysLeft}d left</Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>

              <Card variant="elevated" padding="lg">
                <h2 className="text-base font-semibold text-[#1B1B24] flex items-center gap-2">
                  <Layers className="h-4 w-4 text-[#3525CD]" />
                  Learning Progress
                </h2>
                <div className="mt-3 space-y-2 text-sm text-[#464555]">
                  <p>
                    Flashcards mastered:{' '}
                    <strong className="text-[#1B1B24] tabular-nums">
                      {data?.learningProgress.knownFlashcards ?? 0} / {data?.learningProgress.totalFlashcards ?? 0}
                    </strong>
                  </p>
                  <p>
                    Completed quizzes:{' '}
                    <strong className="text-[#1B1B24] tabular-nums">
                      {data?.learningProgress.quizzesCompleted ?? 0}
                    </strong>
                  </p>
                  <Link to="/progress-analytics" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#3525CD] hover:underline">
                    Open Progress & Analytics
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </Card>
            </div>
          </div>
        </>
      )}
    </PageContainer>
  );
}
