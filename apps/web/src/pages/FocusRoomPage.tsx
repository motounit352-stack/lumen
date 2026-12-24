import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Clock, Pause, Play, RotateCcw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiClientError, apiRequest } from '../lib/api';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { PageContainer } from '../components/ui/PageContainer';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StateViews';

const FOCUS_STORAGE_KEY = 'lumen_active_focus_timer';

interface StoredTimerState {
  running: boolean;
  phase: 'focus' | 'short_break' | 'long_break';
  mode: 'pomodoro' | 'custom';
  plannedSec: number;
  remainingSec: number;
  targetEndMs: number | null;
  startedAtIso: string | null;
  subjectName: string;
  label: string;
}

interface FocusSessionDto {
  id: string;
  subjectName?: string;
  label?: string;
  mode: 'pomodoro' | 'custom';
  actualDurationSec: number;
  endedAt: string;
}

interface FocusSummary {
  todayMinutes: number;
  weekMinutes: number;
  totalMinutes: number;
  totalSessions: number;
}

export function FocusRoomPage() {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading } = useAuth();

  const [timer, setTimer] = useState<StoredTimerState>(() => {
    try {
      const saved = window.localStorage.getItem(FOCUS_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as StoredTimerState;
    } catch {
      // Ignore invalid storage
    }
    return {
      running: false,
      phase: 'focus',
      mode: 'pomodoro',
      plannedSec: 25 * 60,
      remainingSec: 25 * 60,
      targetEndMs: null,
      startedAtIso: null,
      subjectName: '',
      label: '',
    };
  });

  const [customMins, setCustomMins] = useState(30);
  const [sessions, setSessions] = useState<FocusSessionDto[]>([]);
  const [summary, setSummary] = useState<FocusSummary | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const finishingRef = useRef(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(FOCUS_STORAGE_KEY, JSON.stringify(timer));
    } catch {
      // Ignore storage failures
    }
  }, [timer]);

  const loadSessions = useCallback(async () => {
    if (!user) return;
    try {
      const res = await apiRequest<{ sessions: FocusSessionDto[]; summary: FocusSummary }>(
        '/focus/sessions',
      );
      setSessions(res.sessions);
      setSummary(res.summary);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Unable to load focus history.');
    }
  }, [user]);

  useEffect(() => {
    if (user) void loadSessions();
  }, [user, loadSessions]);

  const finishAndRecordSession = useCallback(
    async (completedTimer: StoredTimerState) => {
      if (finishingRef.current) return;
      finishingRef.current = true;

      // Immediately stop the running timer so refreshes/StrictMode do not double-submit
      setTimer((prev) => ({
        ...prev,
        running: false,
        remainingSec: prev.plannedSec,
        targetEndMs: null,
        startedAtIso: null,
      }));

      if (completedTimer.phase !== 'focus') {
        finishingRef.current = false;
        setTimer((prev) => ({
          ...prev,
          running: false,
          phase: 'focus',
          plannedSec: 25 * 60,
          remainingSec: 25 * 60,
          targetEndMs: null,
          startedAtIso: null,
        }));
        return;
      }

      setSaving(true);
      setErrorMsg('');
      try {
        await apiRequest('/focus/sessions', {
          method: 'POST',
          body: JSON.stringify({
            subjectName: completedTimer.subjectName || undefined,
            label: completedTimer.label || undefined,
            mode: completedTimer.mode,
            plannedDurationSec: completedTimer.plannedSec,
            actualDurationSec: completedTimer.plannedSec,
            startedAt: completedTimer.startedAtIso ?? new Date(Date.now() - completedTimer.plannedSec * 1000).toISOString(),
            endedAt: new Date().toISOString(),
            completed: true,
          }),
        });
        setSavedBanner(`Recorded ${Math.round(completedTimer.plannedSec / 60)}m focus session!`);
        void loadSessions();
      } catch (err) {
        setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to save session.');
      } finally {
        setSaving(false);
        finishingRef.current = false;
      }
    },
    [loadSessions],
  );

  // Timestamp-based tick so timer stays accurate across navigation and refreshes
  useEffect(() => {
    if (!timer.running || !timer.targetEndMs) return;

    const interval = setInterval(() => {
      const secsLeft = Math.max(0, Math.ceil((timer.targetEndMs! - Date.now()) / 1000));
      if (secsLeft <= 0) {
        clearInterval(interval);
        void finishAndRecordSession(timer);
      } else {
        setTimer((prev) => ({ ...prev, remainingSec: secsLeft }));
      }
    }, 500);

    return () => clearInterval(interval);
  }, [timer, finishAndRecordSession]);

  const applyPreset = (
    phase: StoredTimerState['phase'],
    minutes: number,
    mode: StoredTimerState['mode'],
  ) => {
    setSavedBanner('');
    setTimer((prev) => ({
      ...prev,
      running: false,
      phase,
      mode,
      plannedSec: minutes * 60,
      remainingSec: minutes * 60,
      targetEndMs: null,
      startedAtIso: null,
    }));
  };

  const toggleStartPause = () => {
    setSavedBanner('');
    if (timer.running) {
      const left = timer.targetEndMs
        ? Math.max(0, Math.ceil((timer.targetEndMs - Date.now()) / 1000))
        : timer.remainingSec;
      setTimer((prev) => ({
        ...prev,
        running: false,
        remainingSec: left,
        targetEndMs: null,
      }));
    } else {
      setTimer((prev) => ({
        ...prev,
        running: true,
        startedAtIso: prev.startedAtIso ?? new Date().toISOString(),
        targetEndMs: Date.now() + prev.remainingSec * 1000,
      }));
    }
  };

  const handleReset = () => {
    setTimer((prev) => ({
      ...prev,
      running: false,
      remainingSec: prev.plannedSec,
      targetEndMs: null,
      startedAtIso: null,
    }));
  };

  if (authLoading) return <PageContainer><LoadingState rows={4} /></PageContainer>;
  if (!user) {
    return (
      <PageContainer maxWidth="prose">
        <EmptyState
          icon={<Clock className="h-6 w-6" />}
          title="Sign in to use Focus Room"
          description="Run Pomodoro or custom focus timers that persist across pages and record real study time."
          actionLabel="Sign in"
          onAction={() => navigate('/login')}
        />
      </PageContainer>
    );
  }

  const mins = Math.floor(timer.remainingSec / 60);
  const secs = timer.remainingSec % 60;

  return (
    <PageContainer maxWidth="prose">
      <div className="space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-[#1B1B24]">Focus Room</h1>
          <p className="mt-1 text-sm text-[#464555]">
            Only completed focus sessions are saved to your study analytics.
          </p>
        </div>

        {errorMsg && <ErrorState message={errorMsg} />}
        {savedBanner && (
          <div className="flex items-center justify-center gap-2 rounded-[12px] bg-[#DCFCE7] px-4 py-2.5 text-sm text-[#14532D]">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{savedBanner}</span>
          </div>
        )}

        <Card variant="elevated" padding="lg" className="text-center space-y-5">
          <div className="flex flex-wrap justify-center gap-2">
            <Button size="sm" variant={timer.phase === 'focus' && timer.plannedSec === 1500 ? 'primary' : 'secondary'} onClick={() => applyPreset('focus', 25, 'pomodoro')}>
              Pomodoro 25m
            </Button>
            <Button size="sm" variant={timer.phase === 'short_break' ? 'primary' : 'secondary'} onClick={() => applyPreset('short_break', 5, 'pomodoro')}>
              Short Break 5m
            </Button>
            <Button size="sm" variant={timer.phase === 'long_break' ? 'primary' : 'secondary'} onClick={() => applyPreset('long_break', 15, 'pomodoro')}>
              Long Break 15m
            </Button>
          </div>

          <div className="py-4">
            <Badge tone={timer.phase === 'focus' ? 'primary' : 'success'}>
              {timer.phase === 'focus' ? 'Focus Session' : timer.phase === 'short_break' ? 'Short Break' : 'Long Break'}
            </Badge>
            <p className="mt-3 font-mono-lumen text-5xl font-semibold tabular-nums text-[#1B1B24] sm:text-6xl">
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 text-left sm:grid-cols-3">
            <div>
              <label htmlFor="focus-subject" className="mb-1 block text-xs font-medium text-[#464555]">
                Subject (optional)
              </label>
              <select
                id="focus-subject"
                value={timer.subjectName}
                onChange={(e) => setTimer((p) => ({ ...p, subjectName: e.target.value }))}
                className="h-10 w-full rounded-[10px] border border-[#C7C4D8] bg-white px-3 text-sm"
              >
                <option value="">General Study</option>
                {(profile?.subjects ?? []).map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <Input
              label="Session label (optional)"
              placeholder="e.g., NCERT Numericals"
              value={timer.label}
              onChange={(e) => setTimer((p) => ({ ...p, label: e.target.value }))}
            />
            <div className="flex items-end gap-1.5">
              <Input
                label="Custom (mins)"
                type="number"
                min={1}
                max={180}
                value={customMins}
                onChange={(e) => setCustomMins(Number(e.target.value) || 30)}
              />
              <Button
                type="button"
                variant="secondary"
                onClick={() => applyPreset('focus', Math.min(180, Math.max(1, customMins)), 'custom')}
              >
                Set
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button onClick={toggleStartPause} disabled={saving} className="min-w-32">
              {timer.running ? (
                <>
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  {timer.remainingSec < timer.plannedSec ? 'Resume' : 'Start Focus'}
                </>
              )}
            </Button>
            <Button variant="secondary" onClick={handleReset} disabled={saving}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset
            </Button>
          </div>
        </Card>

        {/* Real Focus Statistics */}
        {summary && (
          <div className="grid grid-cols-3 gap-4">
            <Card variant="elevated" padding="md">
              <p className="text-xs text-[#464555]">Today</p>
              <p className="mt-1 font-heading text-xl font-semibold tabular-nums text-[#1B1B24]">
                {summary.todayMinutes}m
              </p>
            </Card>
            <Card variant="elevated" padding="md">
              <p className="text-xs text-[#464555]">Last 7 Days</p>
              <p className="mt-1 font-heading text-xl font-semibold tabular-nums text-[#1B1B24]">
                {summary.weekMinutes}m
              </p>
            </Card>
            <Card variant="elevated" padding="md">
              <p className="text-xs text-[#464555]">Completed Sessions</p>
              <p className="mt-1 font-heading text-xl font-semibold tabular-nums text-[#1B1B24]">
                {summary.totalSessions}
              </p>
            </Card>
          </div>
        )}

        <Card variant="elevated" padding="lg">
          <h2 className="text-base font-semibold text-[#1B1B24]">Session History</h2>
          {sessions.length === 0 ? (
            <p className="mt-2 text-sm text-[#464555]">
              No completed focus sessions yet. Finish a timer to log your first session.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-[#E4E1EE]">
              {sessions.map((s) => (
                <li key={s.id} className="flex items-center justify-between py-2.5 text-sm">
                  <div>
                    <p className="font-medium text-[#1B1B24]">
                      {s.label || s.subjectName || 'Focus Session'}
                    </p>
                    <p className="text-xs text-[#464555]">
                      {s.subjectName ? `${s.subjectName} • ` : ''}
                      {new Date(s.endedAt).toLocaleString()}
                    </p>
                  </div>
                  <Badge tone="success" className="tabular-nums">
                    {Math.round(s.actualDurationSec / 60)} mins
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </PageContainer>
  );
}
