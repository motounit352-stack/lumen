import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, CheckCircle2, GitFork, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiClientError, apiRequest } from '../lib/api';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { PageContainer } from '../components/ui/PageContainer';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StateViews';

interface RootNode {
  id: string;
  label: string;
  parentId: string | null;
  level: 'foundational' | 'prerequisite' | 'core' | 'advanced';
  whyItMatters: string;
  understood: boolean;
}

interface RootTreeDto {
  _id: string;
  title: string;
  mainConcept: string;
  nodes: RootNode[];
}

export function RootTreePage() {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading } = useAuth();
  const [trees, setTrees] = useState<RootTreeDto[]>([]);
  const [active, setActive] = useState<RootTreeDto | null>(null);
  const [mainConcept, setMainConcept] = useState('');
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const loadTrees = useCallback(async () => {
    if (!user) return;
    try {
      const res = await apiRequest<{ trees: RootTreeDto[] }>('/visual/root-trees');
      setTrees(res.trees);
      if (res.trees[0] && !active) setActive(res.trees[0]);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Unable to load root trees.');
    }
  }, [user, active]);

  useEffect(() => {
    if (user) void loadTrees();
  }, [user, loadTrees]);

  const handleGenerate = async (e: FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setErrorMsg('');
    try {
      const res = await apiRequest<{ tree: RootTreeDto }>('/visual/root-trees/generate', {
        method: 'POST',
        body: JSON.stringify({
          mainConcept: mainConcept.trim(),
          language: profile?.preferredLanguage ?? 'english',
        }),
      });
      setActive(res.tree);
      void loadTrees();
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Root tree generation failed.');
    } finally {
      setGenerating(false);
    }
  };

  const toggleUnderstood = async (nodeId: string) => {
    if (!active) return;
    const nextNodes = active.nodes.map((n) =>
      n.id === nodeId ? { ...n, understood: !n.understood } : n,
    );
    setActive({ ...active, nodes: nextNodes });
    await apiRequest(`/visual/root-trees/${active._id}`, {
      method: 'PATCH',
      body: JSON.stringify({ nodes: nextNodes }),
    });
  };

  if (authLoading) return <PageContainer><LoadingState rows={3} /></PageContainer>;
  if (!user) {
    return (
      <PageContainer maxWidth="prose">
        <EmptyState icon={<GitFork className="h-6 w-6" />} title="Sign in to use Root Tree" description="Trace foundational concepts and prerequisites leading up to advanced topics." actionLabel="Sign in" onAction={() => navigate('/login')} />
      </PageContainer>
    );
  }

  const nextRecommended = active?.nodes.find((n) => !n.understood);

  return (
    <PageContainer>
      <div className="mb-5">
        <h1 className="text-2xl font-semibold text-[#1B1B24]">Root Tree</h1>
        <p className="text-sm text-[#464555]">
          Understand foundational prerequisites leading to advanced concepts and track mastery.
        </p>
      </div>
      {errorMsg && <div className="mb-4"><ErrorState message={errorMsg} /></div>}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-4">
          <Card variant="elevated" padding="md">
            <form onSubmit={handleGenerate} className="space-y-3">
              <Input label="Target Concept" required value={mainConcept} onChange={(e) => setMainConcept(e.target.value)} placeholder="e.g., Differential Calculus" />
              <Button type="submit" disabled={generating} className="w-full">
                <Sparkles className="h-4 w-4" /> {generating ? 'Tracing...' : 'Build Prerequisite Tree'}
              </Button>
            </form>
          </Card>
          {trees.map((t) => (
            <button key={t._id} type="button" onClick={() => setActive(t)} className={`w-full rounded-[12px] border p-3 text-left text-sm cursor-pointer ${active?._id === t._id ? 'border-[#3525CD] bg-[#EEF2FF]' : 'border-[#C7C4D8] bg-white'}`}>
              <p className="font-medium truncate">{t.title}</p>
              <p className="text-xs text-[#464555]">
                {t.nodes.filter((n) => n.understood).length}/{t.nodes.length} understood
              </p>
            </button>
          ))}
        </div>

        <div className="lg:col-span-8 space-y-4">
          {active ? (
            <>
              {nextRecommended && (
                <Card variant="recessed" padding="sm" className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs sm:text-sm text-[#1B1B24]">
                    <strong>Recommended Next Prerequisite:</strong> {nextRecommended.label}
                  </p>
                  <Button size="sm" variant="secondary" onClick={() => navigate('/study-planner')}>
                    <CalendarDays className="h-3.5 w-3.5" /> Plan in Study Planner
                  </Button>
                </Card>
              )}

              {active.nodes.map((node) => (
                <Card key={node.id} variant="elevated" padding="md" className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge tone={node.level === 'foundational' ? 'primary' : 'neutral'}>{node.level}</Badge>
                      <h2 className="text-sm font-semibold text-[#1B1B24]">{node.label}</h2>
                    </div>
                    <p className="mt-1 text-xs text-[#464555]">{node.whyItMatters}</p>
                  </div>
                  <Button
                    size="sm"
                    variant={node.understood ? 'soft' : 'secondary'}
                    onClick={() => void toggleUnderstood(node.id)}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {node.understood ? 'Understood' : 'Mark Understood'}
                  </Button>
                </Card>
              ))}
            </>
          ) : (
            <EmptyState icon={<GitFork className="h-6 w-6" />} title="No Root Tree selected" description="Enter a target concept on the left to trace its prerequisites." />
          )}
        </div>
      </div>
    </PageContainer>
  );
}
