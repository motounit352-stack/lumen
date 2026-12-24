import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, CheckCircle2, Plus, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiClientError, apiRequest } from '../lib/api';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Dialog } from '../components/ui/Dialog';
import { Input } from '../components/ui/Input';
import { PageContainer } from '../components/ui/PageContainer';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StateViews';

interface RevisionCandidate {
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

interface RevisionQueueResponse {
  overdue: RevisionCandidate[];
  today: RevisionCandidate[];
  upcoming: RevisionCandidate[];
  totalPending: number;
}

export function RevisionCenterPage() {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading } = useAuth();

  const [queue, setQueue] = useState<RevisionQueueResponse | null>(null);
  const [subjectFilter, setSubjectFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [addOpen, setAddOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [newDate, setNewDate] = useState(() => new Date().toISOString().slice(0, 10));

  const loadQueue = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const qs = subjectFilter ? `?subjectName=${encodeURIComponent(subjectFilter)}` : '';
      const res = await apiRequest<RevisionQueueResponse>(`/revision${qs}`);
      setQueue(res);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Unable to load revision queue.');
    } finally {
      setLoading(false);
    }
  }, [user, subjectFilter]);

  useEffect(() => {
    if (user) void loadQueue();
  }, [user, loadQueue]);

  const handleMarkRevised = async (item: RevisionCandidate) => {
    try {
      if (item.sourceType === 'manual_topic') {
        await apiRequest(`/revision/items/${item.id}/complete`, { method: 'POST' });
      } else if (item.sourceType === 'mistake') {
        await apiRequest(`/mistakes/${item.sourceId}`, {
          method: 'PATCH',
          body: JSON.stringify({ reviewStatus: 'reviewed' }),
        });
      }
      void loadQueue();
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Could not update item.');
    }
  };

  const handleScheduleTopic = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/revision/items', {
        method: 'POST',
        body: JSON.stringify({
          title: newTitle.trim(),
          subjectName: newSubject.trim() || undefined,
          dueDate: newDate,
          sourceType: 'manual_topic',
        }),
      });
      setAddOpen(false);
      setNewTitle('');
      void loadQueue();
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Could not schedule revision.');
    }
  };

  const openSourceModule = (item: RevisionCandidate) => {
    if (item.sourceType === 'flashcard') navigate('/flashcards');
    else if (item.sourceType === 'mistake') navigate('/mistake-bank');
    else if (item.sourceType === 'quiz_topic') navigate('/quiz-tests');
    else navigate('/smart-notes');
  };

  if (authLoading) return <PageContainer><LoadingState rows={4} /></PageContainer>;
  if (!user) {
    return (
      <PageContainer maxWidth="prose">
        <EmptyState
          icon={<RefreshCw className="h-6 w-6" />}
          title="Sign in to use Revision Center"
          description="Your overdue flashcards, Mistake Bank items, weak quiz topics, and scheduled topics are combined here automatically."
          actionLabel="Sign in"
          onAction={() => navigate('/login')}
        />
      </PageContainer>
    );
  }

  const renderSection = (title: string, items: RevisionCandidate[], tone: 'error' | 'primary' | 'neutral') => (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <h2 className="text-base font-semibold text-[#1B1B24]">{title}</h2>
        <Badge tone={tone}>{items.length}</Badge>
      </div>
      {items.length === 0 ? (
        <Card variant="recessed" padding="sm">
          <p className="text-xs text-[#464555]">No items in this bucket.</p>
        </Card>
      ) : (
        items.map((item) => (
          <Card key={item.id} variant="elevated" padding="md" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                {item.subjectName && <Badge tone="primary">{item.subjectName}</Badge>}
                <Badge tone="neutral">{item.sourceType.replace('_', ' ')}</Badge>
                <span className="text-xs text-[#6E6C7E] tabular-nums">{item.dueDate}</span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-[#1B1B24]">{item.title}</p>
              <p className="mt-0.5 text-xs text-[#464555]">Reason: {item.reason}</p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <Button size="sm" onClick={() => openSourceModule(item)}>
                Revise Now
              </Button>
              {(item.sourceType === 'manual_topic' || item.sourceType === 'mistake') && (
                <Button size="sm" variant="secondary" onClick={() => void handleMarkRevised(item)}>
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Mark Revised
                </Button>
              )}
            </div>
          </Card>
        ))
      )}
    </div>
  );

  return (
    <PageContainer>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#1B1B24]">Revision Center</h1>
          <p className="text-sm text-[#464555]">
            Connected revision queue built strictly from your due flashcards, mistakes, quizzes, and marked topics.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter revision by subject"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="h-10 rounded-[10px] border border-[#C7C4D8] bg-white px-3 text-sm"
          >
            <option value="">All Subjects</option>
            {(profile?.subjects ?? []).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <Button onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Mark Topic for Revision
          </Button>
        </div>
      </div>

      {errorMsg && <div className="mb-4"><ErrorState message={errorMsg} onRetry={loadQueue} /></div>}

      {loading ? (
        <LoadingState rows={3} />
      ) : !queue || queue.totalPending === 0 ? (
        <EmptyState
          icon={<Calendar className="h-6 w-6" />}
          title="Nothing due for revision right now"
          description="As you review flashcards, complete quizzes, or mark topics for revision, they will appear here with clear reasons."
          actionLabel="Mark a Topic"
          onAction={() => setAddOpen(true)}
        />
      ) : (
        <div className="space-y-6">
          {renderSection('Overdue Revisions', queue.overdue, 'error')}
          {renderSection("Today's Revisions", queue.today, 'primary')}
          {renderSection('Upcoming Revisions', queue.upcoming, 'neutral')}
        </div>
      )}

      <Dialog open={addOpen} onClose={() => setAddOpen(false)} title="Mark Topic for Revision">
        <form onSubmit={handleScheduleTopic} className="space-y-3.5">
          <Input label="Topic or chapter" required value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="e.g., Rotational Motion — Moment of Inertia" />
          <Input label="Subject (optional)" value={newSubject} onChange={(e) => setNewSubject(e.target.value)} placeholder="Physics" />
          <Input label="Revision date" type="date" required value={newDate} onChange={(e) => setNewDate(e.target.value)} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button type="submit">Schedule Revision</Button>
          </div>
        </form>
      </Dialog>
    </PageContainer>
  );
}
