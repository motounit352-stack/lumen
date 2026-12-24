import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Gamepad2, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiClientError, apiRequest } from '../lib/api';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { PageContainer } from '../components/ui/PageContainer';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StateViews';

interface GameItem {
  id: string;
  prompt: string;
  options?: string[];
  matchRight?: string;
  correctAnswer: string;
  explanation: string;
}

interface GameSessionDto {
  _id: string;
  title: string;
  topicName: string;
  subjectName?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  gameType: 'quiz_challenge' | 'concept_match' | 'fill_blank' | 'true_false';
  learningObjective: string;
  items: GameItem[];
  bestScore: number;
  attempts: Array<{ score: number; maxScore: number }>;
}

export function GameStudioPage() {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading } = useAuth();
  const [games, setGames] = useState<GameSessionDto[]>([]);
  const [activeGame, setActiveGame] = useState<GameSessionDto | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const [topicName, setTopicName] = useState('');
  const [subjectName, setSubjectName] = useState('');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [gameType, setGameType] = useState<GameSessionDto['gameType']>('quiz_challenge');
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const loadGames = useCallback(async () => {
    if (!user) return;
    try {
      const res = await apiRequest<{ games: GameSessionDto[] }>('/visual/games');
      setGames(res.games);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Unable to load games.');
    }
  }, [user]);

  useEffect(() => {
    if (user) void loadGames();
  }, [user, loadGames]);

  const handleGenerate = async (e: FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setErrorMsg('');
    try {
      const res = await apiRequest<{ game: GameSessionDto }>('/visual/games/generate', {
        method: 'POST',
        body: JSON.stringify({
          topicName: topicName.trim(),
          subjectName: subjectName.trim() || undefined,
          academicLevel: profile?.educationLevel,
          difficulty,
          gameType,
          language: profile?.preferredLanguage ?? 'english',
        }),
      });
      setActiveGame(res.game);
      setAnswers({});
      setSubmitted(false);
      void loadGames();
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Game generation failed.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmitGame = async () => {
    if (!activeGame) return;
    const score = activeGame.items.filter(
      (i) => (answers[i.id] ?? '').trim().toLowerCase() === i.correctAnswer.trim().toLowerCase(),
    ).length;
    setSubmitted(true);
    try {
      await apiRequest(`/visual/games/${activeGame._id}/attempt`, {
        method: 'POST',
        body: JSON.stringify({ score, maxScore: activeGame.items.length }),
      });
      void loadGames();
    } catch {
      // Non-blocking
    }
  };

  if (authLoading) return <PageContainer><LoadingState rows={3} /></PageContainer>;
  if (!user) {
    return (
      <PageContainer maxWidth="prose">
        <EmptyState
          icon={<Gamepad2 className="h-6 w-6" />}
          title="Sign in to use Game Studio"
          description="Generate structured educational MCQ, True/False, Fill-in-the-Blank, and Concept-Matching games."
          actionLabel="Sign in"
          onAction={() => navigate('/login')}
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[#1B1B24]">Game Studio</h1>
          <p className="text-sm text-[#464555]">
            Template-based educational games with clear learning objectives and explanations.
          </p>
        </div>
        {activeGame && (
          <Button variant="secondary" size="sm" onClick={() => setActiveGame(null)}>
            All Games
          </Button>
        )}
      </div>

      {errorMsg && <div className="mb-4"><ErrorState message={errorMsg} /></div>}

      {activeGame ? (
        <div className="mx-auto max-w-3xl space-y-4">
          <Card variant="elevated" padding="md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <Badge tone="primary">{activeGame.gameType.replace('_', ' ')}</Badge>
                <h2 className="mt-1.5 text-lg font-semibold text-[#1B1B24]">{activeGame.title}</h2>
                <p className="text-xs text-[#464555]">Objective: {activeGame.learningObjective}</p>
              </div>
              {submitted ? (
                <Button
                  size="sm"
                  onClick={() => {
                    setAnswers({});
                    setSubmitted(false);
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Replay
                </Button>
              ) : (
                <Button size="sm" onClick={handleSubmitGame}>
                  Check Score
                </Button>
              )}
            </div>
          </Card>

          {activeGame.items.map((item, idx) => {
            const isCorrect =
              (answers[item.id] ?? '').trim().toLowerCase() === item.correctAnswer.trim().toLowerCase();
            return (
              <Card key={item.id} variant="elevated" padding="md" className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-[#1B1B24]">
                    {idx + 1}. {item.prompt}
                  </p>
                  {submitted && (
                    <Badge tone={isCorrect ? 'success' : 'error'} icon={isCorrect ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}>
                      {isCorrect ? 'Correct' : 'Incorrect'}
                    </Badge>
                  )}
                </div>

                {activeGame.gameType === 'true_false' ? (
                  <div className="flex gap-2">
                    {['True', 'False'].map((opt) => (
                      <Button
                        key={opt}
                        size="sm"
                        disabled={submitted}
                        variant={answers[item.id] === opt ? 'primary' : 'secondary'}
                        onClick={() => setAnswers((p) => ({ ...p, [item.id]: opt }))}
                      >
                        {opt}
                      </Button>
                    ))}
                  </div>
                ) : item.options && item.options.length > 0 ? (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {item.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        disabled={submitted}
                        onClick={() => setAnswers((p) => ({ ...p, [item.id]: opt }))}
                        className={`rounded-[10px] border px-3 py-2 text-left text-sm cursor-pointer ${
                          answers[item.id] === opt ? 'border-[#3525CD] bg-[#EEF2FF]' : 'border-[#C7C4D8]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                ) : (
                  <Input
                    disabled={submitted}
                    placeholder="Type your answer..."
                    value={answers[item.id] ?? ''}
                    onChange={(e) => setAnswers((p) => ({ ...p, [item.id]: e.target.value }))}
                  />
                )}

                {submitted && (
                  <div className="rounded-[10px] bg-[#F3F2FA] p-2.5 text-xs text-[#1B1B24]">
                    <strong>Answer:</strong> {item.correctAnswer} — {item.explanation}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card variant="elevated" padding="lg" className="lg:col-span-5">
            <h2 className="text-base font-semibold text-[#1B1B24]">Generate Educational Game</h2>
            <form onSubmit={handleGenerate} className="mt-4 space-y-3.5">
              <Input label="Topic" required value={topicName} onChange={(e) => setTopicName(e.target.value)} placeholder="e.g., Periodic Table Trends" />
              <Input label="Subject (optional)" value={subjectName} onChange={(e) => setSubjectName(e.target.value)} placeholder="Chemistry" />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="game-type" className="mb-1 block text-sm font-medium">Template</label>
                  <select id="game-type" value={gameType} onChange={(e) => setGameType(e.target.value as GameSessionDto['gameType'])} className="h-10 w-full rounded-[10px] border border-[#C7C4D8] px-2.5 text-sm">
                    <option value="quiz_challenge">Quiz Challenge</option>
                    <option value="true_false">True / False</option>
                    <option value="fill_blank">Fill in the Blank</option>
                    <option value="concept_match">Concept Match</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="game-diff" className="mb-1 block text-sm font-medium">Difficulty</label>
                  <select id="game-diff" value={difficulty} onChange={(e) => setDifficulty(e.target.value as 'easy' | 'medium' | 'hard')} className="h-10 w-full rounded-[10px] border border-[#C7C4D8] px-2.5 text-sm">
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
              </div>
              <Button type="submit" disabled={generating} className="w-full">
                <Sparkles className="h-4 w-4" /> {generating ? 'Generating...' : 'Generate & Play'}
              </Button>
            </form>
          </Card>

          <div className="lg:col-span-7 space-y-3">
            <h2 className="text-base font-semibold text-[#1B1B24]">Saved Games</h2>
            {games.length === 0 ? (
              <EmptyState icon={<Gamepad2 className="h-5 w-5" />} title="No games yet" description="Generate your first topic game to practise concepts." />
            ) : (
              games.map((g) => (
                <Card key={g._id} variant="interactive" padding="md" className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#1B1B24]">{g.title}</p>
                    <p className="text-xs text-[#464555] capitalize">
                      {g.gameType.replace('_', ' ')} • {g.difficulty} • Best: {g.bestScore}/{g.items.length}
                    </p>
                  </div>
                  <Button size="sm" onClick={() => { setActiveGame(g); setAnswers({}); setSubmitted(false); }}>
                    Play
                  </Button>
                </Card>
              ))
            )}
          </div>
        </div>
      )}
    </PageContainer>
  );
}
