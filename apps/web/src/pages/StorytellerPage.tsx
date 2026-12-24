import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpenText, NotebookPen, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiClientError, apiRequest } from '../lib/api';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { PageContainer } from '../components/ui/PageContainer';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StateViews';

interface StoryDto {
  _id: string;
  title: string;
  topicName: string;
  language: 'english' | 'hindi' | 'hinglish';
  sections: Array<{ heading: string; narrative: string; conceptHighlight: string }>;
  keyLearningPoints: string[];
  factualRecap: string;
  fictionalAnalogyNotice: string;
}

export function StorytellerPage() {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading } = useAuth();
  const [stories, setStories] = useState<StoryDto[]>([]);
  const [active, setActive] = useState<StoryDto | null>(null);
  const [topicName, setTopicName] = useState('');
  const [language, setLanguage] = useState<'english' | 'hindi' | 'hinglish'>(profile?.preferredLanguage ?? 'english');
  const [length, setLength] = useState<'short' | 'medium' | 'long'>('medium');
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const loadStories = useCallback(async () => {
    if (!user) return;
    try {
      const res = await apiRequest<{ stories: StoryDto[] }>('/visual/stories');
      setStories(res.stories);
      if (res.stories[0] && !active) setActive(res.stories[0]);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Unable to load stories.');
    }
  }, [user, active]);

  useEffect(() => {
    if (user) void loadStories();
  }, [user, loadStories]);

  const handleGenerate = async (e: FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setErrorMsg('');
    try {
      const res = await apiRequest<{ story: StoryDto }>('/visual/stories/generate', {
        method: 'POST',
        body: JSON.stringify({
          topicName: topicName.trim(),
          academicLevel: profile?.educationLevel,
          length,
          language,
        }),
      });
      setActive(res.story);
      void loadStories();
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Story generation failed.');
    } finally {
      setGenerating(false);
    }
  };

  if (authLoading) return <PageContainer><LoadingState rows={3} /></PageContainer>;
  if (!user) {
    return (
      <PageContainer maxWidth="prose">
        <EmptyState icon={<BookOpenText className="h-6 w-6" />} title="Sign in to use Storyteller" description="Learn tough concepts through age-appropriate stories in English, Hindi, or Hinglish." actionLabel="Sign in" onAction={() => navigate('/login')} />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className="mb-5">
        <h1 className="text-2xl font-semibold text-[#1B1B24]">Storyteller</h1>
        <p className="text-sm text-[#464555]">Understand abstract concepts through labeled narrative analogies and factual recaps.</p>
      </div>
      {errorMsg && <div className="mb-4"><ErrorState message={errorMsg} /></div>}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-4">
          <Card variant="elevated" padding="md">
            <form onSubmit={handleGenerate} className="space-y-3">
              <Input label="Topic" required value={topicName} onChange={(e) => setTopicName(e.target.value)} placeholder="e.g., Osmosis & Diffusion" />
              <div className="grid grid-cols-2 gap-2">
                <select aria-label="Language" value={language} onChange={(e) => setLanguage(e.target.value as 'english' | 'hindi' | 'hinglish')} className="h-10 rounded-[10px] border border-[#C7C4D8] px-2.5 text-sm">
                  <option value="english">English</option>
                  <option value="hindi">Hindi</option>
                  <option value="hinglish">Hinglish</option>
                </select>
                <select aria-label="Length" value={length} onChange={(e) => setLength(e.target.value as 'short' | 'medium' | 'long')} className="h-10 rounded-[10px] border border-[#C7C4D8] px-2.5 text-sm">
                  <option value="short">Short</option>
                  <option value="medium">Medium</option>
                  <option value="long">Long</option>
                </select>
              </div>
              <Button type="submit" disabled={generating} className="w-full">
                <Sparkles className="h-4 w-4" /> {generating ? 'Writing...' : 'Generate Story'}
              </Button>
            </form>
          </Card>

          <div className="space-y-2">
            {stories.map((s) => (
              <button key={s._id} type="button" onClick={() => setActive(s)} className={`w-full rounded-[12px] border p-3 text-left text-sm cursor-pointer ${active?._id === s._id ? 'border-[#3525CD] bg-[#EEF2FF]' : 'border-[#C7C4D8] bg-white'}`}>
                <p className="font-medium truncate">{s.title}</p>
                <p className="text-xs text-[#464555] capitalize">{s.language}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-8">
          {active ? (
            <Card variant="elevated" padding="lg" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge tone="ai">{active.fictionalAnalogyNotice}</Badge>
                <Button size="sm" variant="soft" onClick={() => navigate('/smart-notes', { state: { prefillNote: { title: active.title, content: active.factualRecap } } })}>
                  <NotebookPen className="h-3.5 w-3.5" /> Save Recap to Notes
                </Button>
              </div>
              <h2 className="text-xl font-semibold text-[#1B1B24]">{active.title}</h2>
              {active.sections.map((sec, i) => (
                <div key={i} className="space-y-1.5 border-b border-[#E4E1EE] pb-3">
                  <h3 className="text-sm font-semibold text-[#3525CD]">{sec.heading}</h3>
                  <p className="text-sm leading-relaxed text-[#1B1B24]">{sec.narrative}</p>
                  <p className="text-xs text-[#712AE2] font-medium">Concept: {sec.conceptHighlight}</p>
                </div>
              ))}
              <div className="rounded-[12px] bg-[#F3F2FA] p-4 text-sm">
                <p className="font-semibold text-[#1B1B24]">Factual Recap</p>
                <p className="mt-1 text-[#464555]">{active.factualRecap}</p>
              </div>
            </Card>
          ) : (
            <EmptyState icon={<BookOpenText className="h-6 w-6" />} title="No story selected" description="Generate a story on the left to start reading." />
          )}
        </div>
      </div>
    </PageContainer>
  );
}
