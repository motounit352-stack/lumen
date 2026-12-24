import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  List,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiClientError, apiRequest } from '../lib/api';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Dialog } from '../components/ui/Dialog';
import { Input } from '../components/ui/Input';
import { PageContainer } from '../components/ui/PageContainer';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StateViews';
import { Tabs } from '../components/ui/Tabs';

interface StudyTaskDto {
  id: string;
  title: string;
  subjectName?: string;
  topicName?: string;
  scheduledDate: string;
  startTime?: string;
  endTime?: string;
  durationMin: number;
  priority: 'high' | 'medium' | 'normal';
  status: 'pending' | 'completed' | 'overdue';
  source: 'manual' | 'ai_confirmed';
}

interface StudyPlanDto {
  id: string;
  title: string;
  dailyAvailableMinutes: number;
  preferredStudyDays: string[];
  examDates: Array<{ label: string; date: string }>;
  tasks: StudyTaskDto[];
}

interface DraftTask {
  title: string;
  subjectName?: string;
  topicName?: string;
  scheduledDate: string;
  startTime?: string;
  endTime?: string;
  durationMin: number;
  priority: 'high' | 'medium' | 'normal';
  includesBreakNote?: string;
}

type ViewScope = 'daily' | 'weekly' | 'monthly';
type DisplayMode = 'list' | 'calendar';

export function StudyPlannerPage() {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading } = useAuth();

  const [plan, setPlan] = useState<StudyPlanDto | null>(null);
  const [viewScope, setViewScope] = useState<ViewScope>('weekly');
  const [displayMode, setDisplayMode] = useState<DisplayMode>('list');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [overlapBanner, setOverlapBanner] = useState(false);

  // Add Task dialog
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskSubject, setTaskSubject] = useState('');
  const [taskDate, setTaskDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [taskStart, setTaskStart] = useState('17:00');
  const [taskEnd, setTaskEnd] = useState('17:45');
  const [taskDuration, setTaskDuration] = useState(45);
  const [taskPriority, setTaskPriority] = useState<'high' | 'medium' | 'normal'>('normal');

  // Exam Date dialog
  const [examModalOpen, setExamModalOpen] = useState(false);
  const [examLabel, setExamLabel] = useState('');
  const [examDate, setExamDate] = useState('');

  // AI Plan Generator dialog
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiSubjects, setAiSubjects] = useState('');
  const [aiTopics, setAiTopics] = useState('');
  const [aiMinutes, setAiMinutes] = useState(120);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiDraft, setAiDraft] = useState<{
    planTitle: string;
    rationale: string;
    tasks: DraftTask[];
  } | null>(null);

  const loadPlan = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const params = new URLSearchParams();
      if (subjectFilter) params.set('subjectName', subjectFilter);
      if (statusFilter) params.set('status', statusFilter);
      const res = await apiRequest<{ plan: StudyPlanDto }>(`/planner?${params.toString()}`);
      setPlan(res.plan);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Unable to load study plan.');
    } finally {
      setLoading(false);
    }
  }, [user, subjectFilter, statusFilter]);

  useEffect(() => {
    if (user) void loadPlan();
  }, [user, loadPlan]);

  useEffect(() => {
    if (profile?.subjects && profile.subjects.length > 0 && !aiSubjects) {
      setAiSubjects(profile.subjects.join(', '));
    }
  }, [profile?.subjects, aiSubjects]);

  const todayIso = new Date().toISOString().slice(0, 10);

  const visibleTasks = useMemo(() => {
    const all = plan?.tasks ?? [];
    if (viewScope === 'daily') {
      return all.filter((t) => t.scheduledDate === todayIso);
    }
    if (viewScope === 'weekly') {
      const end = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
      return all.filter((t) => t.scheduledDate >= todayIso && t.scheduledDate <= end || t.status === 'overdue');
    }
    const monthEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    return all.filter((t) => t.scheduledDate <= monthEnd);
  }, [plan, viewScope, todayIso]);

  const overdueTasks = useMemo(
    () => (plan?.tasks ?? []).filter((t) => t.status === 'overdue'),
    [plan],
  );

  const tasksByDate = useMemo(() => {
    const map = new Map<string, StudyTaskDto[]>();
    for (const t of visibleTasks) {
      const list = map.get(t.scheduledDate) ?? [];
      list.push(t);
      map.set(t.scheduledDate, list);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [visibleTasks]);

  const handleAddTask = async (e: FormEvent) => {
    e.preventDefault();
    setOverlapBanner(false);
    try {
      const res = await apiRequest<{ task: StudyTaskDto; overlapWarning: boolean }>('/planner/tasks', {
        method: 'POST',
        body: JSON.stringify({
          title: taskTitle.trim(),
          subjectName: taskSubject.trim() || undefined,
          scheduledDate: taskDate,
          startTime: taskStart || undefined,
          endTime: taskEnd || undefined,
          durationMin: taskDuration,
          priority: taskPriority,
        }),
      });
      setOverlapBanner(res.overlapWarning);
      setTaskModalOpen(false);
      setTaskTitle('');
      void loadPlan();
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to add task.');
    }
  };

  const handleToggleTask = async (task: StudyTaskDto) => {
    const nextStatus = task.status === 'completed' ? 'pending' : 'completed';
    try {
      await apiRequest(`/planner/tasks/${task.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      void loadPlan();
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Could not update task.');
    }
  };

  const handleRescheduleToToday = async (taskId: string) => {
    try {
      await apiRequest(`/planner/tasks/${taskId}`, {
        method: 'PATCH',
        body: JSON.stringify({ scheduledDate: todayIso, status: 'pending' }),
      });
      void loadPlan();
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Could not reschedule task.');
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await apiRequest(`/planner/tasks/${taskId}`, { method: 'DELETE' });
      void loadPlan();
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to delete task.');
    }
  };

  const handleAddExam = async (e: FormEvent) => {
    e.preventDefault();
    if (!plan || !examLabel.trim() || !examDate) return;
    try {
      await apiRequest('/planner/exams', {
        method: 'PUT',
        body: JSON.stringify({
          examDates: [...plan.examDates, { label: examLabel.trim(), date: examDate }],
        }),
      });
      setExamLabel('');
      setExamDate('');
      setExamModalOpen(false);
      void loadPlan();
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Could not save exam date.');
    }
  };

  const handleGeneratePlan = async (e: FormEvent) => {
    e.preventDefault();
    setAiGenerating(true);
    setErrorMsg('');
    try {
      const subjects = aiSubjects
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const topicsToComplete = aiTopics
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const res = await apiRequest<{
        draft: { planTitle: string; rationale: string; tasks: DraftTask[] };
      }>('/planner/generate', {
        method: 'POST',
        body: JSON.stringify({
          subjects: subjects.length > 0 ? subjects : ['General'],
          topicsToComplete,
          dailyAvailableMinutes: aiMinutes,
          preferredStudyDays: plan?.preferredStudyDays ?? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
          startDateIso: todayIso,
        }),
      });
      setAiDraft(res.draft);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'AI plan generation failed.');
    } finally {
      setAiGenerating(false);
    }
  };

  const handleConfirmDraft = async () => {
    if (!aiDraft) return;
    try {
      await apiRequest('/planner/confirm-draft', {
        method: 'POST',
        body: JSON.stringify({ tasks: aiDraft.tasks }),
      });
      setAiDraft(null);
      setAiModalOpen(false);
      void loadPlan();
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Could not save AI plan.');
    }
  };

  if (authLoading) return <PageContainer><LoadingState rows={4} /></PageContainer>;
  if (!user) {
    return (
      <PageContainer maxWidth="prose">
        <EmptyState
          icon={<CalendarDays className="h-6 w-6" />}
          title="Sign in to use Study Planner"
          description="Plan daily, weekly, and monthly study tasks, track exam dates, and generate editable AI schedules."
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
          <h1 className="text-2xl font-semibold text-[#1B1B24]">Study Planner</h1>
          <p className="text-sm text-[#464555]">
            Organize daily, weekly, and monthly tasks around your student-entered exam dates.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setExamModalOpen(true)}>
            + Exam Date
          </Button>
          <Button variant="soft" onClick={() => setAiModalOpen(true)}>
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            AI Study Plan
          </Button>
          <Button onClick={() => setTaskModalOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Task
          </Button>
        </div>
      </div>

      {overlapBanner && (
        <div className="mb-4 flex items-center gap-2 rounded-[12px] border border-[#B45309]/40 bg-[#FEF3C7] px-4 py-2.5 text-sm text-[#78350F]">
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Heads up: This task overlaps with another scheduled time slot on the same day.</span>
        </div>
      )}

      {overdueTasks.length > 0 && (
        <Card variant="recessed" padding="sm" className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-[#B45309]/30">
          <p className="text-xs sm:text-sm text-[#78350F]">
            <strong>{overdueTasks.length} missed task(s)</strong> from earlier dates. Missed tasks are
            never moved automatically—choose whether to reschedule them.
          </p>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => void handleRescheduleToToday(overdueTasks[0].id)}
          >
            Reschedule First to Today
          </Button>
        </Card>
      )}

      {/* Controls Bar */}
      <Card variant="elevated" padding="sm" className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Tabs<ViewScope>
            ariaLabel="Planner time scope"
            activeId={viewScope}
            onChange={setViewScope}
            items={[
              { id: 'daily', label: 'Daily' },
              { id: 'weekly', label: 'Weekly' },
              { id: 'monthly', label: 'Monthly' },
            ]}
          />
          <Tabs<DisplayMode>
            ariaLabel="Display mode"
            activeId={displayMode}
            onChange={setDisplayMode}
            items={[
              { id: 'list', label: 'List', icon: <List className="h-3.5 w-3.5" /> },
              { id: 'calendar', label: 'Calendar', icon: <CalendarDays className="h-3.5 w-3.5" /> },
            ]}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter tasks by subject"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="h-9 rounded-[8px] border border-[#C7C4D8] bg-white px-2.5 text-xs"
          >
            <option value="">All Subjects</option>
            {(profile?.subjects ?? []).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select
            aria-label="Filter tasks by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-[8px] border border-[#C7C4D8] bg-white px-2.5 text-xs"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="overdue">Overdue</option>
          </select>
        </div>
      </Card>

      {errorMsg && <div className="mb-4"><ErrorState message={errorMsg} onRetry={loadPlan} /></div>}

      {loading ? (
        <LoadingState rows={3} />
      ) : visibleTasks.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="h-6 w-6" />}
          title="No study tasks in this view"
          description="Add a task manually or generate an editable AI weekly study plan based on your available hours."
          actionLabel="Add Study Task"
          onAction={() => setTaskModalOpen(true)}
        />
      ) : displayMode === 'calendar' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {tasksByDate.map(([dateIso, dayTasks]) => (
            <Card key={dateIso} variant="elevated" padding="md" className="space-y-2.5">
              <div className="flex items-center justify-between border-b border-[#E4E1EE] pb-2">
                <p className="text-sm font-semibold text-[#1B1B24] tabular-nums">{dateIso}</p>
                {dateIso === todayIso && <Badge tone="primary">Today</Badge>}
              </div>
              {dayTasks.map((t) => (
                <div key={t.id} className="rounded-[10px] bg-[#F8F8FC] p-2.5 border border-[#E4E1EE] text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => void handleToggleTask(t)}
                      className={`text-left font-medium cursor-pointer ${
                        t.status === 'completed' ? 'line-through text-[#6E6C7E]' : 'text-[#1B1B24]'
                      }`}
                    >
                      {t.title}
                    </button>
                    <Badge tone={t.status === 'completed' ? 'success' : t.status === 'overdue' ? 'warning' : 'neutral'}>
                      {t.status}
                    </Badge>
                  </div>
                  <p className="mt-1 text-[#464555] tabular-nums">
                    {t.startTime ? `${t.startTime} • ` : ''}
                    {t.durationMin}m {t.subjectName ? `• ${t.subjectName}` : ''}
                  </p>
                </div>
              ))}
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-2.5">
          {visibleTasks.map((t) => (
            <Card key={t.id} variant="elevated" padding="sm" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => void handleToggleTask(t)}
                  aria-label={`Toggle ${t.title}`}
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border cursor-pointer ${
                    t.status === 'completed'
                      ? 'border-[#15803D] bg-[#15803D] text-white'
                      : 'border-[#777587] bg-white'
                  }`}
                >
                  {t.status === 'completed' && <CheckCircle2 className="h-3.5 w-3.5" />}
                </button>
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className={`text-sm font-medium ${t.status === 'completed' ? 'line-through text-[#6E6C7E]' : 'text-[#1B1B24]'}`}>
                      {t.title}
                    </p>
                    {t.source === 'ai_confirmed' && <Badge tone="ai">AI Suggested</Badge>}
                  </div>
                  <p className="text-xs text-[#464555] tabular-nums">
                    {t.scheduledDate} {t.startTime ? `• ${t.startTime}` : ''} • {t.durationMin} mins
                    {t.subjectName ? ` • ${t.subjectName}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {t.status === 'overdue' && (
                  <Button size="sm" variant="secondary" onClick={() => void handleRescheduleToToday(t.id)}>
                    Move to Today
                  </Button>
                )}
                <Badge tone={t.status === 'completed' ? 'success' : t.status === 'overdue' ? 'warning' : 'neutral'}>
                  {t.status}
                </Badge>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-[#BA1A1A]"
                  onClick={() => void handleDeleteTask(t.id)}
                  aria-label={`Delete ${t.title}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add Task Modal */}
      <Dialog open={taskModalOpen} onClose={() => setTaskModalOpen(false)} title="Add Study Task">
        <form onSubmit={handleAddTask} className="space-y-3.5">
          <Input label="Task title" required value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} placeholder="e.g., Revise Electrostatics Gauss Law" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input label="Subject (optional)" value={taskSubject} onChange={(e) => setTaskSubject(e.target.value)} placeholder="Physics" />
            <Input label="Date" type="date" required value={taskDate} onChange={(e) => setTaskDate(e.target.value)} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Input label="Start" type="time" value={taskStart} onChange={(e) => setTaskStart(e.target.value)} />
            <Input label="End" type="time" value={taskEnd} onChange={(e) => setTaskEnd(e.target.value)} />
            <Input label="Mins" type="number" min={5} max={600} value={taskDuration} onChange={(e) => setTaskDuration(Number(e.target.value) || 45)} />
          </div>
          <div>
            <label htmlFor="task-prio" className="mb-1 block text-sm font-medium">Priority</label>
            <select id="task-prio" value={taskPriority} onChange={(e) => setTaskPriority(e.target.value as 'high' | 'medium' | 'normal')} className="h-10 w-full rounded-[10px] border border-[#C7C4D8] px-3 text-sm">
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="normal">Normal</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setTaskModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Task</Button>
          </div>
        </form>
      </Dialog>

      {/* Exam Date Modal */}
      <Dialog open={examModalOpen} onClose={() => setExamModalOpen(false)} title="Add Exam Date">
        <form onSubmit={handleAddExam} className="space-y-3.5">
          <Input label="Exam name" required value={examLabel} onChange={(e) => setExamLabel(e.target.value)} placeholder="e.g., Physics Pre-Board" />
          <Input label="Exam date" type="date" required value={examDate} onChange={(e) => setExamDate(e.target.value)} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setExamModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Exam</Button>
          </div>
        </form>
      </Dialog>

      {/* AI Plan Generator Modal */}
      <Dialog
        open={aiModalOpen}
        onClose={() => {
          setAiModalOpen(false);
          setAiDraft(null);
        }}
        title="Generate AI Study Plan"
        description="AI drafts respect your daily time budget and require your confirmation before saving."
      >
        {!aiDraft ? (
          <form onSubmit={handleGeneratePlan} className="space-y-3.5">
            <Input label="Subjects (comma separated)" required value={aiSubjects} onChange={(e) => setAiSubjects(e.target.value)} placeholder="Physics, Chemistry, Mathematics" />
            <Input label="Topics to complete (optional)" value={aiTopics} onChange={(e) => setAiTopics(e.target.value)} placeholder="Electrostatics, Aldehydes, Integration" />
            <Input label="Daily available minutes" type="number" min={15} max={600} value={aiMinutes} onChange={(e) => setAiMinutes(Number(e.target.value) || 120)} />
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => setAiModalOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={aiGenerating}>
                {aiGenerating ? 'Generating Draft...' : 'Generate Draft'}
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-3">
            <Badge tone="ai">AI-Suggested Draft (Editable)</Badge>
            <p className="text-xs text-[#464555]">{aiDraft.rationale}</p>
            <div className="max-h-64 space-y-2 overflow-y-auto">
              {aiDraft.tasks.map((t, idx) => (
                <div key={idx} className="rounded-[10px] border border-[#E4E1EE] p-2.5 space-y-1.5">
                  <Input
                    value={t.title}
                    onChange={(e) => {
                      const next = [...aiDraft.tasks];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setAiDraft({ ...aiDraft, tasks: next });
                    }}
                  />
                  <p className="text-xs text-[#464555] tabular-nums">
                    {t.scheduledDate} • {t.durationMin} mins {t.includesBreakNote ? `• ${t.includesBreakNote}` : ''}
                  </p>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => setAiDraft(null)}>Back</Button>
              <Button onClick={handleConfirmDraft}>Confirm & Save Plan</Button>
            </div>
          </div>
        )}
      </Dialog>
    </PageContainer>
  );
}
