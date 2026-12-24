import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  MessageCircleQuestion,
  RotateCcw,
  Trash2,
  XCircle,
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

interface MistakeDto {
  id: string;
  subjectName?: string;
  topicName?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  questionSnapshot: string;
  options: string[];
  studentAnswer: string;
  correctAnswer: string;
  explanation: string;
  personalNote?: string;
  reviewStatus: 'needs_review' | 'reviewed' | 'resolved';
  repeatCount: number;
  createdAt: string;
}

export function MistakeBankPage() {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading } = useAuth();

  const [mistakes, setMistakes] = useState<MistakeDto[]>([]);
  const [subjectFilter, setSubjectFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [retryTarget, setRetryTarget] = useState<MistakeDto | null>(null);
  const [retryAnswer, setRetryAnswer] = useState('');
  const [retryFeedback, setRetryFeedback] = useState<string | null>(null);

  const [noteTarget, setNoteTarget] = useState<MistakeDto | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<MistakeDto | null>(null);

  const loadMistakes = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const params = new URLSearchParams();
      if (subjectFilter) params.set('subjectName', subjectFilter);
      if (statusFilter) params.set('reviewStatus', statusFilter);

      const res = await apiRequest<{ mistakes: MistakeDto[] }>(
        `/mistakes?${params.toString()}`,
      );
      setMistakes(res.mistakes);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Unable to load Mistake Bank.');
    } finally {
      setLoading(false);
    }
  }, [user, subjectFilter, statusFilter]);

  useEffect(() => {
    if (user) void loadMistakes();
  }, [user, loadMistakes]);

  const handleMarkReviewed = async (m: MistakeDto) => {
    try {
      const res = await apiRequest<{ mistake: MistakeDto }>(`/mistakes/${m.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          reviewStatus: m.reviewStatus === 'reviewed' ? 'needs_review' : 'reviewed',
        }),
      });
      setMistakes((prev) => prev.map((item) => (item.id === m.id ? res.mistake : item)));
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Status update failed.');
    }
  };

  const handleSavePersonalNote = async () => {
    if (!noteTarget) return;
    try {
      const res = await apiRequest<{ mistake: MistakeDto }>(`/mistakes/${noteTarget.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ personalNote: noteDraft }),
      });
      setMistakes((prev) =>
        prev.map((item) => (item.id === noteTarget.id ? res.mistake : item)),
      );
      setNoteTarget(null);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Could not save personal note.');
    }
  };

  const handleRetrySubmit = async () => {
    if (!retryTarget || !retryAnswer) return;
    try {
      const res = await apiRequest<{ isCorrect: boolean; mistake: MistakeDto }>(
        `/mistakes/${retryTarget.id}/retry`,
        {
          method: 'POST',
          body: JSON.stringify({ selectedAnswer: retryAnswer }),
        },
      );
      setMistakes((prev) =>
        prev.map((item) => (item.id === retryTarget.id ? res.mistake : item)),
      );
      setRetryFeedback(
        res.isCorrect
          ? 'Correct! Marked as Resolved.'
          : 'Not quite right yet. Review the explanation and try again later.',
      );
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Retry failed.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/mistakes/${deleteTarget.id}`, { method: 'DELETE' });
      setMistakes((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to remove mistake.');
    }
  };

  if (authLoading) return <PageContainer><LoadingState rows={4} /></PageContainer>;
  if (!user) {
    return (
      <PageContainer maxWidth="prose">
        <EmptyState
          icon={<RotateCcw className="h-6 w-6" />}
          title="Sign in to view Mistake Bank"
          description="Incorrect answers from Quiz & Tests are automatically captured here so you can retry and resolve weak concepts."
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
          <h1 className="text-2xl font-semibold text-[#1B1B24]">Mistake Bank</h1>
          <p className="text-sm text-[#464555]">
            Review wrong quiz answers, add personal reminders, and retry questions.
          </p>
        </div>
        <Button onClick={() => navigate('/quiz-tests')}>Take Practice Quiz</Button>
      </div>

      {/* Filters */}
      <Card variant="elevated" padding="sm" className="mb-5 flex flex-wrap items-center gap-3">
        <select
          aria-label="Filter mistakes by subject"
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="h-9 rounded-[8px] border border-[#C7C4D8] bg-white px-3 text-xs"
        >
          <option value="">All Subjects</option>
          {(profile?.subjects ?? []).map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          aria-label="Filter mistakes by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-[8px] border border-[#C7C4D8] bg-white px-3 text-xs"
        >
          <option value="">All Statuses</option>
          <option value="needs_review">Needs Review</option>
          <option value="reviewed">Reviewed</option>
          <option value="resolved">Resolved</option>
        </select>
      </Card>

      {errorMsg && <div className="mb-4"><ErrorState message={errorMsg} onRetry={loadMistakes} /></div>}

      {loading ? (
        <LoadingState rows={3} />
      ) : mistakes.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="h-6 w-6" />}
          title="No mistakes recorded"
          description="Incorrect answers from Quiz & Tests appear here automatically for focused revision."
          actionLabel="Start a Quiz"
          onAction={() => navigate('/quiz-tests')}
        />
      ) : (
        <div className="space-y-4">
          {mistakes.map((m) => (
            <Card key={m.id} variant="elevated" padding="md" className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {m.subjectName && <Badge tone="primary">{m.subjectName}</Badge>}
                  {m.topicName && <Badge tone="neutral">{m.topicName}</Badge>}
                  {m.repeatCount >= 2 && (
                    <Badge tone="warning">Repeated ({m.repeatCount} attempts)</Badge>
                  )}
                  <Badge
                    tone={
                      m.reviewStatus === 'resolved'
                        ? 'success'
                        : m.reviewStatus === 'reviewed'
                          ? 'primary'
                          : 'error'
                    }
                  >
                    {m.reviewStatus.replace('_', ' ')}
                  </Badge>
                </div>
                <span className="text-xs text-[#6E6C7E]">
                  {new Date(m.createdAt).toLocaleDateString()}
                </span>
              </div>

              <p className="text-sm font-semibold text-[#1B1B24]">{m.questionSnapshot}</p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-[10px] bg-[#FFDAD6]/50 p-3 text-xs text-[#93000A]">
                  <p className="font-semibold flex items-center gap-1">
                    <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    Your Answer
                  </p>
                  <p className="mt-1">{m.studentAnswer}</p>
                </div>
                <div className="rounded-[10px] bg-[#DCFCE7] p-3 text-xs text-[#14532D]">
                  <p className="font-semibold flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Correct Answer
                  </p>
                  <p className="mt-1">{m.correctAnswer}</p>
                </div>
              </div>

              <div className="rounded-[10px] bg-[#F3F2FA] p-3 text-xs text-[#1B1B24]">
                <strong>Explanation:</strong> {m.explanation}
                {m.personalNote && (
                  <p className="mt-2 border-t border-[#E4E1EE] pt-2 text-[#464555]">
                    <strong>Personal Note:</strong> {m.personalNote}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    onClick={() => {
                      setRetryTarget(m);
                      setRetryAnswer('');
                      setRetryFeedback(null);
                    }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Retry
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => void handleMarkReviewed(m)}
                  >
                    {m.reviewStatus === 'reviewed' ? 'Mark Needs Review' : 'Mark Reviewed'}
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setNoteTarget(m);
                      setNoteDraft(m.personalNote ?? '');
                    }}
                  >
                    Personal Note
                  </Button>
                  <Button
                    size="sm"
                    variant="soft"
                    onClick={() => navigate('/doubt-box')}
                  >
                    <MessageCircleQuestion className="h-3.5 w-3.5" aria-hidden="true" />
                    Ask Doubt Box
                  </Button>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-[#BA1A1A]"
                  onClick={() => setDeleteTarget(m)}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Remove
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Retry Mistake Dialog */}
      <Dialog
        open={Boolean(retryTarget)}
        onClose={() => setRetryTarget(null)}
        title="Retry Question"
        description={retryTarget?.questionSnapshot}
        footer={
          <>
            <Button variant="secondary" onClick={() => setRetryTarget(null)}>Close</Button>
            <Button disabled={!retryAnswer} onClick={handleRetrySubmit}>Check Answer</Button>
          </>
        }
      >
        <div className="space-y-2">
          {(retryTarget?.options ?? []).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setRetryAnswer(opt)}
              className={`w-full rounded-[10px] border px-3 py-2 text-left text-sm cursor-pointer ${
                retryAnswer === opt ? 'border-[#3525CD] bg-[#EEF2FF]' : 'border-[#C7C4D8]'
              }`}
            >
              {opt}
            </button>
          ))}
          {retryFeedback && (
            <p className="mt-2 text-sm font-medium text-[#3525CD]">{retryFeedback}</p>
          )}
        </div>
      </Dialog>

      {/* Personal Note Dialog */}
      <Dialog
        open={Boolean(noteTarget)}
        onClose={() => setNoteTarget(null)}
        title="Personal Revision Note"
        footer={
          <>
            <Button variant="secondary" onClick={() => setNoteTarget(null)}>Cancel</Button>
            <Button onClick={handleSavePersonalNote}>Save Note</Button>
          </>
        }
      >
        <Input
          label="Note"
          value={noteDraft}
          onChange={(e) => setNoteDraft(e.target.value)}
          placeholder="Add a reminder about why this was missed..."
        />
      </Dialog>

      {/* Remove Mistake Confirmation */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Remove from Mistake Bank?"
        description="Removing this item does not delete your original quiz attempt history."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDeleteConfirm}>Remove</Button>
          </>
        }
      >
        <p className="text-sm text-[#464555]">{deleteTarget?.questionSnapshot}</p>
      </Dialog>
    </PageContainer>
  );
}
