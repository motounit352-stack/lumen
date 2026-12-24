import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Clock, Sparkles, Timer, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiClientError, apiRequest } from '../lib/api';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { PageContainer } from '../components/ui/PageContainer';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StateViews';

interface MockQuizDto {
  id: string;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  timeLimitMinutes?: number;
  questions: Array<{ id: string; prompt: string; options: string[] }>;
}

interface GradedResult {
  attemptId: string;
  title: string;
  score: number;
  maxScore: number;
  percentage: number;
  breakdown: Array<{
    questionId: string;
    prompt: string;
    selectedAnswer: string | null;
    correctAnswer: string;
    isCorrect: boolean;
    explanation: string;
  }>;
}

export function MockExamsPage() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [subjectName, setSubjectName] = useState('');
  const [topicName, setTopicName] = useState('');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [questionCount, setQuestionCount] = useState(10);
  const [durationMins, setDurationMins] = useState(15);

  const [exam, setExam] = useState<MockQuizDto | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [markedReview, setMarkedReview] = useState<Set<string>>(new Set());
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [result, setResult] = useState<GradedResult | null>(null);
  const [generating, setGenerating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const submitExam = useCallback(async () => {
    if (!exam || submitting) return;
    setSubmitting(true);
    try {
      const idempotencyKey = `mock_${Date.now()}_${Math.random().toString(36).slice(2)}`;
      const res = await apiRequest<{ result: GradedResult }>(`/quizzes/${exam.id}/submit`, {
        method: 'POST',
        body: JSON.stringify({
          idempotencyKey,
          answers: exam.questions.map((q) => ({
            questionId: q.id,
            selectedAnswer: answers[q.id] ?? '(Unanswered)',
          })),
        }),
      });
      setResult(res.result);
      setSecondsLeft(null);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  }, [exam, answers, submitting]);

  useEffect(() => {
    if (secondsLeft === null || result) return;
    if (secondsLeft <= 0) {
      void submitExam();
      return;
    }
    const t = setTimeout(() => setSecondsLeft((s) => (s !== null ? s - 1 : null)), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft, result, submitExam]);

  const handleStart = async (e: FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setErrorMsg('');
    setResult(null);
    try {
      const res = await apiRequest<{ quiz: MockQuizDto }>('/quizzes/generate', {
        method: 'POST',
        body: JSON.stringify({
          subjectName: subjectName.trim() || undefined,
          topicName: topicName.trim(),
          difficulty,
          questionCount,
          timeLimitMinutes: durationMins,
        }),
      });
      setExam(res.quiz);
      setAnswers({});
      setMarkedReview(new Set());
      setSecondsLeft(durationMins * 60);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to generate mock exam.');
    } finally {
      setGenerating(false);
    }
  };

  if (authLoading) return <PageContainer><LoadingState rows={3} /></PageContainer>;
  if (!user) {
    return (
      <PageContainer maxWidth="prose">
        <EmptyState icon={<Timer className="h-6 w-6" />} title="Sign in to take Mock Exams" description="Timed exam simulations with mark-for-review, auto-submit, and Mistake Bank integration." actionLabel="Sign in" onAction={() => navigate('/login')} />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className="mb-5 flex items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold text-[#1B1B24]">Mock Exams</h1>
          <p className="text-sm text-[#464555]">
            Timed practice exams (user-configured; wrong answers feed Mistake Bank automatically).
          </p>
        </div>
        {exam && (
          <Button variant="secondary" size="sm" onClick={() => { setExam(null); setResult(null); setSecondsLeft(null); }}>
            Exit Exam
          </Button>
        )}
      </div>

      {errorMsg && <div className="mb-4"><ErrorState message={errorMsg} /></div>}

      {result ? (
        <div className="mx-auto max-w-3xl space-y-4">
          <Card variant="elevated" padding="lg">
            <h2 className="text-xl font-semibold text-[#1B1B24]">{result.title} — Results</h2>
            <p className="mt-1 text-sm text-[#464555] tabular-nums">
              Score: <strong>{result.score} / {result.maxScore} ({result.percentage}%)</strong>
            </p>
          </Card>
          {result.breakdown.map((q, idx) => (
            <Card key={q.questionId} variant="elevated" padding="md">
              <div className="flex justify-between gap-2">
                <p className="text-sm font-semibold">{idx + 1}. {q.prompt}</p>
                <Badge tone={q.isCorrect ? 'success' : 'error'} icon={q.isCorrect ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}>
                  {q.isCorrect ? 'Correct' : 'Incorrect'}
                </Badge>
              </div>
              <p className="mt-1.5 text-xs text-[#464555]">
                Your answer: <strong>{q.selectedAnswer}</strong> • Correct: <strong className="text-[#15803D]">{q.correctAnswer}</strong>
              </p>
              <p className="mt-2 rounded bg-[#F3F2FA] p-2.5 text-xs">{q.explanation}</p>
            </Card>
          ))}
        </div>
      ) : exam ? (
        <div className="mx-auto max-w-3xl space-y-4">
          <Card variant="elevated" padding="md" className="flex items-center justify-between">
            <p className="font-semibold text-[#1B1B24]">{exam.title}</p>
            <div className="flex items-center gap-3">
              {secondsLeft !== null && (
                <Badge tone={secondsLeft < 60 ? 'warning' : 'primary'} icon={<Clock className="h-3.5 w-3.5" />}>
                  {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}
                </Badge>
              )}
              <Button disabled={submitting} onClick={() => void submitExam()}>
                {submitting ? 'Submitting...' : 'Submit Exam'}
              </Button>
            </div>
          </Card>

          {exam.questions.map((q, idx) => (
            <Card key={q.id} variant="elevated" padding="md" className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-semibold">{idx + 1}. {q.prompt}</p>
                <Button
                  size="sm"
                  variant={markedReview.has(q.id) ? 'soft' : 'ghost'}
                  onClick={() =>
                    setMarkedReview((prev) => {
                      const next = new Set(prev);
                      if (next.has(q.id)) next.delete(q.id);
                      else next.add(q.id);
                      return next;
                    })
                  }
                >
                  {markedReview.has(q.id) ? 'Marked' : 'Mark Review'}
                </Button>
              </div>
              <div className="space-y-1.5">
                {q.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setAnswers((p) => ({ ...p, [q.id]: opt }))}
                    className={`w-full rounded-[10px] border px-3 py-2 text-left text-sm cursor-pointer ${
                      answers[q.id] === opt ? 'border-[#3525CD] bg-[#EEF2FF]' : 'border-[#C7C4D8]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card variant="elevated" padding="lg" className="mx-auto max-w-xl">
          <form onSubmit={handleStart} className="space-y-3.5">
            <Input label="Subject" value={subjectName} onChange={(e) => setSubjectName(e.target.value)} placeholder="Physics" />
            <Input label="Chapter / Topic" required value={topicName} onChange={(e) => setTopicName(e.target.value)} placeholder="e.g., Current Electricity" />
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="me-diff" className="mb-1 block text-sm font-medium">Difficulty</label>
                <select id="me-diff" value={difficulty} onChange={(e) => setDifficulty(e.target.value as 'easy' | 'medium' | 'hard')} className="h-10 w-full rounded-[10px] border border-[#C7C4D8] px-2.5 text-sm">
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
              <Input label="Questions" type="number" min={1} max={20} value={questionCount} onChange={(e) => setQuestionCount(Number(e.target.value) || 10)} />
              <Input label="Timer (mins)" type="number" min={1} max={180} value={durationMins} onChange={(e) => setDurationMins(Number(e.target.value) || 15)} />
            </div>
            <Button type="submit" disabled={generating} className="w-full">
              <Sparkles className="h-4 w-4" /> {generating ? 'Preparing Exam...' : 'Start Mock Exam'}
            </Button>
          </form>
        </Card>
      )}
    </PageContainer>
  );
}
