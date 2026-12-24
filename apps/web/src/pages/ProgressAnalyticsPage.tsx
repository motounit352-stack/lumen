import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart3, CheckCircle2, Clock, Flame, Layers } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiClientError, apiRequest } from '../lib/api';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { PageContainer } from '../components/ui/PageContainer';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StateViews';
import { Tabs } from '../components/ui/Tabs';

interface AnalyticsData {
  rangeDays: number;
  studyTimeMinutes: number;
  focusSessionsCount: number;
  completedTasksCount: number;
  totalTasksCount: number;
  studyStreakDays: number;
  quizzesCompleted: number;
  quizAccuracyPct: number | null;
  subjectPerformance: Array<{
    subject: string;
    attempts: number;
    accuracyPct: number;
    sampleQuestions: number;
  }>;
  flashcards: {
    total: number;
    known: number;
    learning: number;
    new: number;
  };
  revisionsCompleted: number;
  mistakes: {
    total: number;
    resolved: number;
    open: number;
    resolutionRatePct: number | null;
  };
}

export function ProgressAnalyticsPage() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [days, setDays] = useState<'7' | '30' | '90'>('30');
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const loadAnalytics = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await apiRequest<{ analytics: AnalyticsData }>(`/analytics?days=${days}`);
      setData(res.analytics);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Unable to load analytics.');
    } finally {
      setLoading(false);
    }
  }, [user, days]);

  useEffect(() => {
    if (user) void loadAnalytics();
  }, [user, loadAnalytics]);

  if (authLoading) return <PageContainer><LoadingState rows={4} /></PageContainer>;
  if (!user) {
    return (
      <PageContainer maxWidth="prose">
        <EmptyState
          icon={<BarChart3 className="h-6 w-6" />}
          title="Sign in to view Progress & Analytics"
          description="Track real Focus Room study time, completed tasks, quiz accuracy, and mistake resolution."
          actionLabel="Sign in"
          onAction={() => navigate('/login')}
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#1B1B24]">Progress & Analytics</h1>
          <p className="text-sm text-[#464555]">
            Calculated strictly from your recorded Focus sessions, Study tasks, Flashcards, and Quizzes.
          </p>
        </div>
        <Tabs<'7' | '30' | '90'>
          ariaLabel="Analytics date range"
          activeId={days}
          onChange={setDays}
          items={[
            { id: '7', label: 'Last 7 days' },
            { id: '30', label: 'Last 30 days' },
            { id: '90', label: 'Last 90 days' },
          ]}
        />
      </div>

      {errorMsg && <div className="mb-4"><ErrorState message={errorMsg} onRetry={loadAnalytics} /></div>}

      {loading || !data ? (
        <LoadingState rows={4} />
      ) : (
        <div className="space-y-6">
          {/* KPI Summary Row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card variant="elevated" padding="md">
              <div className="flex items-center justify-between text-xs text-[#464555]">
                <span>Recorded Study Time</span>
                <Clock className="h-4 w-4 text-[#3525CD]" />
              </div>
              <p className="mt-2 font-heading text-2xl font-semibold tabular-nums text-[#1B1B24]">
                {data.studyTimeMinutes} mins
              </p>
              <p className="mt-1 text-xs text-[#464555]">
                Across {data.focusSessionsCount} completed focus session(s)
              </p>
            </Card>

            <Card variant="elevated" padding="md">
              <div className="flex items-center justify-between text-xs text-[#464555]">
                <span>Completed Tasks</span>
                <CheckCircle2 className="h-4 w-4 text-[#15803D]" />
              </div>
              <p className="mt-2 font-heading text-2xl font-semibold tabular-nums text-[#1B1B24]">
                {data.completedTasksCount} / {data.totalTasksCount}
              </p>
              <p className="mt-1 text-xs text-[#464555]">From Study Planner tasks</p>
            </Card>

            <Card variant="elevated" padding="md">
              <div className="flex items-center justify-between text-xs text-[#464555]">
                <span>Study Streak</span>
                <Flame className="h-4 w-4 text-[#B45309]" />
              </div>
              <p className="mt-2 font-heading text-2xl font-semibold tabular-nums text-[#1B1B24]">
                {data.studyStreakDays} day(s)
              </p>
              <p className="mt-1 text-xs text-[#464555]">Consecutive active days</p>
            </Card>

            <Card variant="elevated" padding="md">
              <div className="flex items-center justify-between text-xs text-[#464555]">
                <span>Quiz Accuracy</span>
                <BarChart3 className="h-4 w-4 text-[#712AE2]" />
              </div>
              <p className="mt-2 font-heading text-2xl font-semibold tabular-nums text-[#1B1B24]">
                {data.quizAccuracyPct !== null ? `${data.quizAccuracyPct}%` : 'No data yet'}
              </p>
              <p className="mt-1 text-xs text-[#464555]">
                {data.quizzesCompleted} quiz attempt(s)
              </p>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Subject-wise Performance */}
            <Card variant="elevated" padding="lg">
              <h2 className="text-base font-semibold text-[#1B1B24]">Subject-wise Performance</h2>
              {data.subjectPerformance.length === 0 ? (
                <p className="mt-2 text-sm text-[#464555]">
                  Complete at least one quiz to view subject accuracy with sample counts.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {data.subjectPerformance.map((sp) => (
                    <div key={sp.subject} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-[#1B1B24]">{sp.subject}</span>
                        <span className="tabular-nums text-[#464555]">
                          {sp.accuracyPct}% ({sp.sampleQuestions} questions, {sp.attempts} attempts)
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#ECEAF5] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#3525CD]"
                          style={{ width: `${sp.accuracyPct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Flashcards & Mistake Reduction */}
            <Card variant="elevated" padding="lg" className="space-y-5">
              <div>
                <h2 className="text-base font-semibold text-[#1B1B24] flex items-center gap-2">
                  <Layers className="h-4 w-4 text-[#3525CD]" />
                  Flashcard Progress
                </h2>
                {data.flashcards.total === 0 ? (
                  <p className="mt-2 text-sm text-[#464555]">No flashcards created yet.</p>
                ) : (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Badge tone="success">{data.flashcards.known} Known</Badge>
                    <Badge tone="warning">{data.flashcards.learning} Learning</Badge>
                    <Badge tone="neutral">{data.flashcards.new} New</Badge>
                    <Badge tone="primary">{data.flashcards.total} Total</Badge>
                  </div>
                )}
              </div>

              <div className="border-t border-[#E4E1EE] pt-4">
                <h2 className="text-base font-semibold text-[#1B1B24]">
                  Revision & Mistake Resolution
                </h2>
                <p className="mt-1.5 text-sm text-[#464555] tabular-nums">
                  Completed revisions: <strong>{data.revisionsCompleted}</strong> • Resolved
                  mistakes: <strong>{data.mistakes.resolved}</strong> / {data.mistakes.total}
                </p>
                <p className="mt-1 text-xs text-[#6E6C7E]">
                  {data.mistakes.resolutionRatePct !== null
                    ? `Mistake resolution rate: ${data.mistakes.resolutionRatePct}%`
                    : 'Not enough mistake history yet (requires at least 3 recorded mistakes).'}
                </p>
              </div>
            </Card>
          </div>
        </div>
      )}
    </PageContainer>
  );
}
