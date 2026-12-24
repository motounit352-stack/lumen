import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, FileCheck2, NotebookPen, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiClientError, apiRequest } from '../lib/api';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { PageContainer } from '../components/ui/PageContainer';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StateViews';

interface EvaluationResult {
  estimatedScore?: string;
  strengths: string[];
  mistakes: string[];
  improvements: string[];
  modelAnswer: string;
  markingBreakdown: string[];
  disclaimer: string;
}

export function AnswerCheckerPage() {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading } = useAuth();

  const [question, setQuestion] = useState('');
  const [studentAnswer, setStudentAnswer] = useState('');
  const [subjectName, setSubjectName] = useState('');
  const [topicName, setTopicName] = useState('');
  const [maxMarks, setMaxMarks] = useState('');
  const [language, setLanguage] = useState<'english' | 'hindi' | 'hinglish'>(
    profile?.preferredLanguage ?? 'english',
  );
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleEvaluate = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await apiRequest<{ evaluation: EvaluationResult }>('/exam/answer-checker', {
        method: 'POST',
        body: JSON.stringify({
          question: question.trim(),
          studentAnswer: studentAnswer.trim(),
          subjectName: subjectName.trim() || undefined,
          topicName: topicName.trim() || undefined,
          maxMarks: maxMarks ? Number(maxMarks) : undefined,
          language,
        }),
      });
      setResult(res.evaluation);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Evaluation failed.');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) return <PageContainer><LoadingState rows={3} /></PageContainer>;
  if (!user) {
    return (
      <PageContainer maxWidth="prose">
        <EmptyState
          icon={<FileCheck2 className="h-6 w-6" />}
          title="Sign in to use Answer Checker"
          description="Get formative AI feedback on your written answers with strengths, missing points, and model answers."
          actionLabel="Sign in"
          onAction={() => navigate('/login')}
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className="mb-4">
        <h1 className="text-2xl font-semibold text-[#1B1B24]">Answer Checker</h1>
        <p className="text-sm text-[#464555]">
          Formative feedback on written answers in English, Hindi, or Hinglish.
        </p>
      </div>

      <div className="mb-5 flex items-center gap-2 rounded-[12px] border border-[#B45309]/40 bg-[#FEF3C7] px-4 py-2.5 text-xs sm:text-sm text-[#78350F]">
        <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          <strong>Formative Guidance Only:</strong> AI feedback is for practice and never represents
          an official examiner or board evaluation.
        </span>
      </div>

      {errorMsg && <div className="mb-4"><ErrorState message={errorMsg} /></div>}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card variant="elevated" padding="lg">
          <form onSubmit={handleEvaluate} className="space-y-3.5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Input label="Subject" value={subjectName} onChange={(e) => setSubjectName(e.target.value)} placeholder="Physics" />
              <Input label="Topic" value={topicName} onChange={(e) => setTopicName(e.target.value)} placeholder="Optics" />
              <Input label="Max marks (optional)" type="number" min={1} max={100} value={maxMarks} onChange={(e) => setMaxMarks(e.target.value)} placeholder="e.g., 5" />
            </div>

            <div>
              <label htmlFor="ac-lang" className="mb-1 block text-sm font-medium">Language</label>
              <select id="ac-lang" value={language} onChange={(e) => setLanguage(e.target.value as 'english' | 'hindi' | 'hinglish')} className="h-10 w-full rounded-[10px] border border-[#C7C4D8] px-3 text-sm">
                <option value="english">English</option>
                <option value="hindi">Hindi</option>
                <option value="hinglish">Hinglish</option>
              </select>
            </div>

            <div>
              <label htmlFor="ac-q" className="mb-1 block text-sm font-medium">Question</label>
              <textarea id="ac-q" rows={2} required value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Paste or type the exam question..." className="w-full rounded-[10px] border border-[#C7C4D8] p-3 text-sm" />
            </div>

            <div>
              <label htmlFor="ac-a" className="mb-1 block text-sm font-medium">Your Written Answer</label>
              <textarea id="ac-a" rows={6} required value={studentAnswer} onChange={(e) => setStudentAnswer(e.target.value)} placeholder="Write your answer here..." className="w-full rounded-[10px] border border-[#C7C4D8] p-3 text-sm" />
            </div>

            <Button type="submit" disabled={loading} className="w-full">
              <Sparkles className="h-4 w-4" /> {loading ? 'Evaluating...' : 'Check Answer'}
            </Button>
          </form>
        </Card>

        <div>
          {result ? (
            <Card variant="elevated" padding="lg" className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-[#1B1B24]">Evaluation Report</h2>
                {result.estimatedScore && <Badge tone="primary">Estimate: {result.estimatedScore}</Badge>}
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-[#15803D]">Strengths</p>
                <ul className="mt-1 list-disc pl-4 text-sm text-[#1B1B24] space-y-1">
                  {result.strengths.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-[#BA1A1A]">Mistakes / Missing Points</p>
                <ul className="mt-1 list-disc pl-4 text-sm text-[#1B1B24] space-y-1">
                  {result.mistakes.map((m, i) => <li key={i}>{m}</li>)}
                </ul>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-[#3525CD]">Suggestions</p>
                <ul className="mt-1 list-disc pl-4 text-sm text-[#1B1B24] space-y-1">
                  {result.improvements.map((imp, i) => <li key={i}>{imp}</li>)}
                </ul>
              </div>

              <div className="rounded-[12px] bg-[#F3F2FA] p-3.5 text-sm">
                <p className="font-semibold text-[#1B1B24] flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#15803D]" /> Model Answer
                </p>
                <p className="mt-1 text-[#464555] whitespace-pre-wrap">{result.modelAnswer}</p>
              </div>

              <Button
                size="sm"
                variant="soft"
                onClick={() =>
                  navigate('/smart-notes', {
                    state: {
                      prefillNote: {
                        title: `Model Answer: ${question.slice(0, 60)}`,
                        content: `Question:\n${question}\n\nModel Answer:\n${result.modelAnswer}`,
                        subjectName: subjectName || undefined,
                      },
                    },
                  })
                }
              >
                <NotebookPen className="h-3.5 w-3.5" /> Save Model Answer to Notes
              </Button>
            </Card>
          ) : (
            <EmptyState icon={<FileCheck2 className="h-6 w-6" />} title="No evaluation yet" description="Submit a question and your answer on the left to receive structured feedback." />
          )}
        </div>
      </div>
    </PageContainer>
  );
}
