import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiClientError, apiRequest } from '../lib/api';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { PageContainer } from '../components/ui/PageContainer';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StateViews';

interface PublicQuizDto {
  id: string;
  title: string;
  subjectName?: string;
  topicName?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  language: 'english' | 'hindi' | 'hinglish';
  timeLimitMinutes?: number;
  questionCount: number;
  questions: Array<{ id: string; prompt: string; options: string[] }>;
}

interface GradedResultDto {
  attemptId: string;
  quizId: string;
  title: string;
  score: number;
  maxScore: number;
  percentage: number;
  breakdown: Array<{
    questionId: string;
    prompt: string;
    options: string[];
    selectedAnswer: string | null;
    correctAnswer: string;
    isCorrect: boolean;
    explanation: string;
  }>;
}

interface AttemptHistoryDto {
  attemptId: string;
  quizId: string;
  title: string;
  subjectName?: string;
  topicName?: string;
  score: number;
  maxScore: number;
  percentage: number;
  submittedAt: string;
}

interface SubjectPerfDto {
  subject: string;
  attempts: number;
  accuracyPct: number;
}

export function QuizTestsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, profile, loading: authLoading } = useAuth();

  const [subjectName, setSubjectName] = useState('');
  const [topicName, setTopicName] = useState('');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [questionCount, setQuestionCount] = useState(5);
  const [timedMinutes, setTimedMinutes] = useState<string>('');
  const [noteId, setNoteId] = useState<string | undefined>(undefined);

  const [activeQuiz, setActiveQuiz] = useState<PublicQuizDto | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [result, setResult] = useState<GradedResultDto | null>(null);
  const [mistakesAdded, setMistakesAdded] = useState(0);

  const [history, setHistory] = useState<AttemptHistoryDto[]>([]);
  const [subjectPerf, setSubjectPerf] = useState<SubjectPerfDto[]>([]);

  const [generating, setGenerating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const loadHistory = useCallback(async () => {
    if (!user) return;
    try {
      const res = await apiRequest<{
        attempts: AttemptHistoryDto[];
        subjectPerformance: SubjectPerfDto[];
      }>('/quizzes/attempts');
      setHistory(res.attempts);
      setSubjectPerf(res.subjectPerformance);
    } catch {
      // Ignore history load noise on initial render
    }
  }, [user]);

  useEffect(() => {
    if (user) void loadHistory();
  }, [user, loadHistory]);

  useEffect(() => {
    const state = location.state as {
      generateFromNote?: { noteId: string; subjectName?: string; topicName?: string };
    } | null;
    if (!state?.generateFromNote) return;
    setNoteId(state.generateFromNote.noteId);
    setSubjectName(state.generateFromNote.subjectName ?? '');
    setTopicName(state.generateFromNote.topicName ?? '');
    navigate('/quiz-tests', { replace: true, state: null });
  }, [location.state, navigate]);

  const submitCurrentQuiz = useCallback(async () => {
    if (!activeQuiz || submitting) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      const idempotencyKey =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `quiz_${Date.now()}_${Math.random().toString(36).slice(2)}`;

      const payloadAnswers = activeQuiz.questions.map((q) => ({
        questionId: q.id,
        selectedAnswer: answers[q.id] ?? '(Unanswered)',
      }));

      const res = await apiRequest<{
        result: GradedResultDto;
        mistakesRecorded: number;
      }>(`/quizzes/${activeQuiz.id}/submit`, {
        method: 'POST',
        body: JSON.stringify({
          answers: payloadAnswers,
          idempotencyKey,
        }),
      });
      setResult(res.result);
      setMistakesAdded(res.mistakesRecorded);
      setSecondsLeft(null);
      void loadHistory();
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Quiz submission failed.');
    } finally {
      setSubmitting(false);
    }
  }, [activeQuiz, answers, submitting, loadHistory]);

  useEffect(() => {
    if (secondsLeft === null || result) return;
    if (secondsLeft <= 0) {
      void submitCurrentQuiz();
      return;
    }
    const timer = setTimeout(() => setSecondsLeft((s) => (s !== null ? s - 1 : null)), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft, result, submitCurrentQuiz]);

  const handleGenerateQuiz = async (e: FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setErrorMsg('');
    setResult(null);
    try {
      const res = await apiRequest<{ quiz: PublicQuizDto }>('/quizzes/generate', {
        method: 'POST',
        body: JSON.stringify({
          noteId,
          subjectName: subjectName.trim() || undefined,
          topicName: topicName.trim() || undefined,
          difficulty,
          questionCount,
          timeLimitMinutes: timedMinutes ? Number(timedMinutes) : undefined,
        }),
      });
      setActiveQuiz(res.quiz);
      setAnswers({});
      setSecondsLeft(
        res.quiz.timeLimitMinutes ? res.quiz.timeLimitMinutes * 60 : null,
      );
      setNoteId(undefined);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Quiz generation failed.');
    } finally {
      setGenerating(false);
    }
  };

  const handleRetake = async (quizId: string) => {
    setErrorMsg('');
    setResult(null);
    try {
      const res = await apiRequest<{ quiz: PublicQuizDto }>(`/quizzes/${quizId}`);
      setActiveQuiz(res.quiz);
      setAnswers({});
      setSecondsLeft(res.quiz.timeLimitMinutes ? res.quiz.timeLimitMinutes * 60 : null);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Could not load quiz.');
    }
  };

  if (authLoading) return <PageContainer><LoadingState rows={4} /></PageContainer>;
  if (!user) {
    return (
      <PageContainer maxWidth="prose">
        <EmptyState
          icon={<ClipboardCheck className="h-6 w-6" />}
          title="Sign in to use Quiz & Tests"
          description="Generate topic-based MCQ quizzes with server-verified scoring, detailed explanations, and automatic Mistake Bank tracking."
          actionLabel="Sign in"
          onAction={() => navigate('/login')}
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#1B1B24]">Quiz & Tests</h1>
          <p className="text-sm text-[#464555]">
            Server-graded MCQ practice—wrong answers are automatically saved to Mistake Bank.
          </p>
        </div>
        {activeQuiz && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setActiveQuiz(null);
              setResult(null);
              setSecondsLeft(null);
            }}
          >
            New Quiz Setup
          </Button>
        )}
      </div>

      {errorMsg && <div className="mb-4"><ErrorState message={errorMsg} /></div>}

      {result ? (
        <div className="mx-auto max-w-3xl space-y-5">
          <Card variant="elevated" padding="lg">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <Badge tone="primary">Quiz Completed</Badge>
                <h2 className="mt-2 text-xl font-semibold text-[#1B1B24]">{result.title}</h2>
                <p className="mt-1 text-sm text-[#464555]">
                  Score:{' '}
                  <strong className="text-[#1B1B24] tabular-nums">
                    {result.score} / {result.maxScore} ({result.percentage}%)
                  </strong>
                  {mistakesAdded > 0 && ` • ${mistakesAdded} added to Mistake Bank`}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {mistakesAdded > 0 && (
                  <Button variant="soft" onClick={() => navigate('/mistake-bank')}>
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Review Mistakes
                  </Button>
                )}
                <Button onClick={() => void handleRetake(result.quizId)}>Retake Quiz</Button>
              </div>
            </div>
          </Card>

          <div className="space-y-3">
            {result.breakdown.map((q, idx) => (
              <Card key={q.questionId} variant="elevated" padding="md">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold text-[#1B1B24]">
                    {idx + 1}. {q.prompt}
                  </p>
                  <Badge
                    tone={q.isCorrect ? 'success' : 'error'}
                    icon={
                      q.isCorrect ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5" />
                      )
                    }
                  >
                    {q.isCorrect ? 'Correct' : 'Incorrect'}
                  </Badge>
                </div>
                <p className="mt-2 text-xs text-[#464555]">
                  Your answer: <strong>{q.selectedAnswer}</strong> • Correct answer:{' '}
                  <strong className="text-[#15803D]">{q.correctAnswer}</strong>
                </p>
                <div className="mt-2.5 rounded-[10px] bg-[#F3F2FA] p-3 text-xs text-[#1B1B24]">
                  <strong>Explanation:</strong> {q.explanation}
                </div>
              </Card>
            ))}
          </div>
        </div>
      ) : activeQuiz ? (
        <div className="mx-auto max-w-3xl space-y-4">
          <Card variant="elevated" padding="md" className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[#1B1B24]">{activeQuiz.title}</h2>
              <p className="text-xs text-[#464555] capitalize">
                {activeQuiz.difficulty} • {activeQuiz.questionCount} questions
              </p>
            </div>
            <div className="flex items-center gap-3">
              {secondsLeft !== null && (
                <Badge tone={secondsLeft < 60 ? 'warning' : 'primary'} icon={<Clock className="h-3.5 w-3.5" />}>
                  {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}
                </Badge>
              )}
              <Button disabled={submitting} onClick={() => void submitCurrentQuiz()}>
                {submitting ? 'Grading...' : 'Submit Quiz'}
              </Button>
            </div>
          </Card>

          {activeQuiz.questions.map((q, idx) => (
            <Card key={q.id} variant="elevated" padding="md">
              <p className="text-sm font-semibold text-[#1B1B24]">
                {idx + 1}. {q.prompt}
              </p>
              <div className="mt-3 space-y-2">
                {q.options.map((opt) => {
                  const selected = answers[q.id] === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                      className={`flex w-full items-center gap-3 rounded-[10px] border px-3.5 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#3525CD] bg-[#EEF2FF] text-[#1E1B4B] font-medium'
                          : 'border-[#C7C4D8] bg-white hover:bg-[#F3F2FA]'
                      }`}
                    >
                      <span
                        className={`h-4 w-4 rounded-full border shrink-0 ${
                          selected ? 'border-4 border-[#3525CD]' : 'border-[#777587]'
                        }`}
                      />
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card variant="elevated" padding="lg" className="lg:col-span-6">
            <h2 className="text-base font-semibold text-[#1B1B24]">
              {noteId ? 'Generate Quiz from Smart Note' : 'Configure New Practice Quiz'}
            </h2>
            <form onSubmit={handleGenerateQuiz} className="mt-4 space-y-4">
              <Input
                label="Subject"
                placeholder="e.g., Physics, Economics"
                value={subjectName}
                onChange={(e) => setSubjectName(e.target.value)}
                list="profile-subjects"
              />
              <datalist id="profile-subjects">
                {(profile?.subjects ?? []).map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>

              <Input
                label="Topic"
                required={!noteId}
                placeholder="e.g., Laws of Motion, Aldol Condensation"
                value={topicName}
                onChange={(e) => setTopicName(e.target.value)}
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="quiz-diff" className="mb-1.5 block text-sm font-medium">
                    Difficulty
                  </label>
                  <select
                    id="quiz-diff"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}
                    className="h-10 w-full rounded-[10px] border border-[#C7C4D8] bg-white px-3 text-sm"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>

                <Input
                  label="Questions"
                  type="number"
                  min={1}
                  max={20}
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value) || 5)}
                />

                <Input
                  label="Timer (mins, optional)"
                  type="number"
                  min={1}
                  max={180}
                  placeholder="Untimed"
                  value={timedMinutes}
                  onChange={(e) => setTimedMinutes(e.target.value)}
                />
              </div>

              <Button type="submit" disabled={generating} className="w-full">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                {generating ? 'Generating Quiz...' : 'Generate & Start Quiz'}
              </Button>
            </form>
          </Card>

          <div className="lg:col-span-6 space-y-4">
            <Card variant="elevated" padding="lg">
              <h2 className="text-base font-semibold text-[#1B1B24]">Subject Performance</h2>
              {subjectPerf.length === 0 ? (
                <p className="mt-2 text-sm text-[#464555]">
                  Complete a quiz to see your accuracy breakdown by subject.
                </p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {subjectPerf.map((sp) => (
                    <li
                      key={sp.subject}
                      className="flex items-center justify-between rounded-[10px] bg-[#F8F8FC] px-3.5 py-2.5 border border-[#E4E1EE] text-sm"
                    >
                      <span className="font-medium text-[#1B1B24]">{sp.subject}</span>
                      <span className="tabular-nums text-[#3525CD] font-semibold">
                        {sp.accuracyPct}% ({sp.attempts} attempts)
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card variant="elevated" padding="lg">
              <h2 className="text-base font-semibold text-[#1B1B24]">Recent Quiz Attempts</h2>
              {history.length === 0 ? (
                <p className="mt-2 text-sm text-[#464555]">No completed quiz attempts yet.</p>
              ) : (
                <ul className="mt-3 divide-y divide-[#E4E1EE]">
                  {history.slice(0, 6).map((item) => (
                    <li key={item.attemptId} className="flex items-center justify-between gap-3 py-2.5">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#1B1B24] truncate">{item.title}</p>
                        <p className="text-xs text-[#464555] tabular-nums">
                          {item.score}/{item.maxScore} ({item.percentage}%)
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => void handleRetake(item.quizId)}
                      >
                        Retake
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </div>
      )}
    </PageContainer>
  );
}
