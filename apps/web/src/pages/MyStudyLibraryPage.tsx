import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Archive,
  BookOpen,
  ExternalLink,
  Image,
  Library,
  Network,
  NotebookPen,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiClientError, apiRequest } from '../lib/api';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { PageContainer } from '../components/ui/PageContainer';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StateViews';
import { Tabs } from '../components/ui/Tabs';

type LibraryCategory = 'all' | 'note' | 'story' | 'essay' | 'mindmap' | 'paper';

interface LibraryItem {
  id: string;
  category: Exclude<LibraryCategory, 'all'>;
  title: string;
  subtitle?: string;
  preview?: string;
  route: string;
  canDelete?: boolean;
  updatedAt?: string;
}

export function MyStudyLibraryPage() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [items, setItems] = useState<LibraryItem[]>([]);
  const [category, setCategory] = useState<LibraryCategory>('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const loadLibrary = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const [notesRes, storiesRes, essaysRes, mapsRes, papersRes] = await Promise.allSettled([
        apiRequest<{ notes: Array<{ id: string; title: string; subjectName?: string; content: string; updatedAt?: string }> }>('/notes?limit=30'),
        apiRequest<{ stories: Array<{ _id: string; title: string; subjectName?: string; topicName: string; updatedAt?: string }> }>('/visual/stories'),
        apiRequest<{ essays: Array<{ _id: string; title: string; subjectName?: string; topicName: string; updatedAt?: string }> }>('/visual/photo-essays'),
        apiRequest<{ maps: Array<{ _id: string; title: string; subjectName?: string; centralTopic: string; updatedAt?: string }> }>('/visual/mind-maps'),
        apiRequest<{ papers: Array<{ _id: string; title: string; subjectName: string; boardOrCurriculum: string; year: number; updatedAt?: string }> }>('/exam/past-papers'),
      ]);

      const combined: LibraryItem[] = [];
      if (notesRes.status === 'fulfilled') {
        for (const n of notesRes.value.notes) {
          combined.push({
            id: n.id,
            category: 'note',
            title: n.title,
            subtitle: n.subjectName || 'Smart Note',
            preview: n.content.slice(0, 120),
            route: '/smart-notes',
            canDelete: true,
            updatedAt: n.updatedAt,
          });
        }
      }
      if (storiesRes.status === 'fulfilled') {
        for (const s of storiesRes.value.stories) {
          combined.push({
            id: s._id,
            category: 'story',
            title: s.title,
            subtitle: s.subjectName || s.topicName,
            route: '/storyteller',
            updatedAt: s.updatedAt,
          });
        }
      }
      if (essaysRes.status === 'fulfilled') {
        for (const e of essaysRes.value.essays) {
          combined.push({
            id: e._id,
            category: 'essay',
            title: e.title,
            subtitle: e.subjectName || e.topicName,
            route: '/photo-essay',
            updatedAt: e.updatedAt,
          });
        }
      }
      if (mapsRes.status === 'fulfilled') {
        for (const m of mapsRes.value.maps) {
          combined.push({
            id: m._id,
            category: 'mindmap',
            title: m.title,
            subtitle: m.subjectName || m.centralTopic,
            route: '/mind-map',
            updatedAt: m.updatedAt,
          });
        }
      }
      if (papersRes.status === 'fulfilled') {
        for (const p of papersRes.value.papers) {
          combined.push({
            id: p._id,
            category: 'paper',
            title: p.title,
            subtitle: `${p.boardOrCurriculum} · ${p.subjectName} · ${p.year}`,
            route: '/previous-year-papers',
            updatedAt: p.updatedAt,
          });
        }
      }

      setItems(combined);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Unable to load Study Library.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) void loadLibrary();
  }, [user, loadLibrary]);

  const handleDeleteNote = async (id: string) => {
    try {
      await apiRequest(`/notes/${id}`, { method: 'DELETE' });
      setItems((prev) => prev.filter((item) => !(item.category === 'note' && item.id === id)));
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Could not delete note.');
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        (item.subtitle ?? '').toLowerCase().includes(q) ||
        (item.preview ?? '').toLowerCase().includes(q)
      );
    });
  }, [items, category, search]);

  const categoryIcon = (cat: LibraryItem['category']) => {
    if (cat === 'note') return <NotebookPen className="h-4 w-4 text-[#3525CD]" />;
    if (cat === 'story') return <BookOpen className="h-4 w-4 text-[#712AE2]" />;
    if (cat === 'essay') return <Image className="h-4 w-4 text-[#0369A1]" />;
    if (cat === 'mindmap') return <Network className="h-4 w-4 text-[#15803D]" />;
    return <Archive className="h-4 w-4 text-[#B45309]" />;
  };

  if (authLoading || loading) {
    return <PageContainer><LoadingState rows={4} /></PageContainer>;
  }

  if (!user) {
    return (
      <PageContainer maxWidth="prose">
        <EmptyState
          icon={<Library className="h-6 w-6" />}
          title="Sign in to view My Study Library"
          description="Access all your saved Smart Notes, Stories, Photo Essays, Mind Maps, and Past Papers in one place."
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
          <h1 className="text-2xl font-semibold text-[#1B1B24]">My Study Library</h1>
          <p className="text-sm text-[#464555]">
            Search and organize your saved notes, stories, photo essays, mind maps, and past papers.
          </p>
        </div>
        <div className="w-full sm:w-72">
          <Input
            placeholder="Search library..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {errorMsg && <div className="mb-4"><ErrorState message={errorMsg} /></div>}

      <div className="mb-5 overflow-x-auto">
        <Tabs<LibraryCategory>
          ariaLabel="Library categories"
          activeId={category}
          onChange={setCategory}
          items={[
            { id: 'all', label: `All (${items.length})` },
            { id: 'note', label: 'Notes' },
            { id: 'story', label: 'Stories' },
            { id: 'essay', label: 'Photo Essays' },
            { id: 'mindmap', label: 'Mind Maps' },
            { id: 'paper', label: 'Past Papers' },
          ]}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Library className="h-6 w-6" />}
          title="No saved items found"
          description="Save notes, stories, photo essays, mind maps, or past papers to see them organized here."
          actionLabel="Open Smart Notes"
          onAction={() => navigate('/smart-notes')}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <Card key={`${item.category}-${item.id}`} variant="elevated" padding="md" className="flex flex-col justify-between gap-3">
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {categoryIcon(item.category)}
                    <Badge tone="neutral">{item.category}</Badge>
                  </div>
                  {item.canDelete && (
                    <button
                      type="button"
                      onClick={() => void handleDeleteNote(item.id)}
                      className="rounded p-1 text-[#6E6C7E] hover:bg-[#FEE2E2] hover:text-[#B91C1C] cursor-pointer"
                      aria-label={`Delete ${item.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <h3 className="text-sm font-semibold text-[#1B1B24] line-clamp-2">{item.title}</h3>
                {item.subtitle && <p className="mt-1 text-xs text-[#464555]">{item.subtitle}</p>}
                {item.preview && <p className="mt-2 text-xs text-[#6E6C7E] line-clamp-2">{item.preview}</p>}
              </div>
              <Button size="sm" variant="secondary" onClick={() => navigate(item.route)}>
                <ExternalLink className="h-3.5 w-3.5" />
                Open
              </Button>
            </Card>
          ))}
        </div>
      )}
    </PageContainer>
  );
}
