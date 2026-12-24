import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronRight, Network, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiClientError, apiRequest } from '../lib/api';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { PageContainer } from '../components/ui/PageContainer';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StateViews';

interface MindMapNode {
  id: string;
  label: string;
  parentId: string | null;
  collapsed?: boolean;
  note?: string;
}

interface MindMapDto {
  _id: string;
  title: string;
  nodes: MindMapNode[];
}

export function MindMapPage() {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading } = useAuth();
  const [maps, setMaps] = useState<MindMapDto[]>([]);
  const [active, setActive] = useState<MindMapDto | null>(null);
  const [topic, setTopic] = useState('');
  const [newNodeLabel, setNewNodeLabel] = useState('');
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const loadMaps = useCallback(async () => {
    if (!user) return;
    try {
      const res = await apiRequest<{ maps: MindMapDto[] }>('/visual/mind-maps');
      setMaps(res.maps);
      if (res.maps[0] && !active) setActive(res.maps[0]);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Unable to load mind maps.');
    }
  }, [user, active]);

  useEffect(() => {
    if (user) void loadMaps();
  }, [user, loadMaps]);

  const handleGenerate = async (e: FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setErrorMsg('');
    try {
      const res = await apiRequest<{ map: MindMapDto }>('/visual/mind-maps/generate', {
        method: 'POST',
        body: JSON.stringify({
          topicOrSource: topic.trim(),
          language: profile?.preferredLanguage ?? 'english',
        }),
      });
      setActive(res.map);
      void loadMaps();
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Mind map generation failed.');
    } finally {
      setGenerating(false);
    }
  };

  const persistNodes = async (nextNodes: MindMapNode[]) => {
    if (!active) return;
    setActive({ ...active, nodes: nextNodes });
    await apiRequest(`/visual/mind-maps/${active._id}`, {
      method: 'PATCH',
      body: JSON.stringify({ nodes: nextNodes }),
    });
  };

  const renderTree = (parentId: string | null, depth = 0) => {
    if (!active) return null;
    const children = active.nodes.filter((n) => n.parentId === parentId);
    if (children.length === 0) return null;

    return (
      <ul className={depth > 0 ? 'ml-6 border-l border-[#C7C4D8] pl-3 space-y-2 mt-2' : 'space-y-2'}>
        {children.map((node) => {
          const hasKids = active.nodes.some((n) => n.parentId === node.id);
          return (
            <li key={node.id}>
              <div className="flex items-center justify-between gap-2 rounded-[10px] border border-[#E4E1EE] bg-[#F8F8FC] px-3 py-2">
                <div className="flex items-center gap-2 min-w-0">
                  {hasKids && (
                    <button
                      type="button"
                      onClick={() =>
                        void persistNodes(
                          active.nodes.map((n) =>
                            n.id === node.id ? { ...n, collapsed: !n.collapsed } : n,
                          ),
                        )
                      }
                      className="text-[#464555] cursor-pointer"
                    >
                      {node.collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>
                  )}
                  <span className="text-sm font-medium text-[#1B1B24]">{node.label}</span>
                </div>
                {node.parentId !== null && (
                  <button
                    type="button"
                    aria-label={`Delete ${node.label}`}
                    onClick={() =>
                      void persistNodes(active.nodes.filter((n) => n.id !== node.id && n.parentId !== node.id))
                    }
                    className="text-[#BA1A1A] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              {!node.collapsed && renderTree(node.id, depth + 1)}
            </li>
          );
        })}
      </ul>
    );
  };

  if (authLoading) return <PageContainer><LoadingState rows={3} /></PageContainer>;
  if (!user) {
    return (
      <PageContainer maxWidth="prose">
        <EmptyState icon={<Network className="h-6 w-6" />} title="Sign in to use Mind Map" description="Organize topics into editable, expandable hierarchies." actionLabel="Sign in" onAction={() => navigate('/login')} />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className="mb-5">
        <h1 className="text-2xl font-semibold text-[#1B1B24]">Mind Map</h1>
        <p className="text-sm text-[#464555]">Organize and connect topic ideas with expandable branches.</p>
      </div>
      {errorMsg && <div className="mb-4"><ErrorState message={errorMsg} /></div>}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-4">
          <Card variant="elevated" padding="md">
            <form onSubmit={handleGenerate} className="space-y-3">
              <Input label="Topic or Concept" required value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g., Thermodynamics Laws" />
              <Button type="submit" disabled={generating} className="w-full">
                <Sparkles className="h-4 w-4" /> {generating ? 'Mapping...' : 'Generate Mind Map'}
              </Button>
            </form>
          </Card>
          {maps.map((m) => (
            <button key={m._id} type="button" onClick={() => setActive(m)} className={`w-full rounded-[12px] border p-3 text-left text-sm cursor-pointer ${active?._id === m._id ? 'border-[#3525CD] bg-[#EEF2FF]' : 'border-[#C7C4D8] bg-white'}`}>
              <p className="font-medium truncate">{m.title}</p>
              <p className="text-xs text-[#464555]">{m.nodes.length} nodes</p>
            </button>
          ))}
        </div>

        <div className="lg:col-span-8">
          {active ? (
            <Card variant="elevated" padding="lg" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-[#1B1B24]">{active.title}</h2>
                <div className="flex gap-2">
                  <Input
                    placeholder="New branch node..."
                    value={newNodeLabel}
                    onChange={(e) => setNewNodeLabel(e.target.value)}
                    className="h-9"
                  />
                  <Button
                    size="sm"
                    onClick={() => {
                      if (!newNodeLabel.trim() || active.nodes.length === 0) return;
                      const rootId = active.nodes[0].id;
                      void persistNodes([
                        ...active.nodes,
                        { id: `n_${Date.now()}`, label: newNodeLabel.trim(), parentId: rootId },
                      ]);
                      setNewNodeLabel('');
                    }}
                  >
                    <Plus className="h-4 w-4" /> Add
                  </Button>
                </div>
              </div>
              {renderTree(null)}
            </Card>
          ) : (
            <EmptyState icon={<Network className="h-6 w-6" />} title="No mind map selected" description="Generate a mind map on the left." />
          )}
        </div>
      </div>
    </PageContainer>
  );
}
