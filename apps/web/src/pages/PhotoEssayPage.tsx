import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Images, Printer, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiClientError, apiRequest } from '../lib/api';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { PageContainer } from '../components/ui/PageContainer';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StateViews';

interface PhotoEssayDto {
  _id: string;
  title: string;
  topicName: string;
  sections: Array<{
    id: string;
    heading: string;
    caption: string;
    visualDescription: string;
    explanation: string;
    provenance: string;
  }>;
}

export function PhotoEssayPage() {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading } = useAuth();
  const [essays, setEssays] = useState<PhotoEssayDto[]>([]);
  const [active, setActive] = useState<PhotoEssayDto | null>(null);
  const [topicName, setTopicName] = useState('');
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const loadEssays = useCallback(async () => {
    if (!user) return;
    try {
      const res = await apiRequest<{ essays: PhotoEssayDto[] }>('/visual/photo-essays');
      setEssays(res.essays);
      if (res.essays[0] && !active) setActive(res.essays[0]);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Unable to load photo essays.');
    }
  }, [user, active]);

  useEffect(() => {
    if (user) void loadEssays();
  }, [user, loadEssays]);

  const handleGenerate = async (e: FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setErrorMsg('');
    try {
      const res = await apiRequest<{ essay: PhotoEssayDto }>('/visual/photo-essays/generate', {
        method: 'POST',
        body: JSON.stringify({
          topicName: topicName.trim(),
          language: profile?.preferredLanguage ?? 'english',
        }),
      });
      setActive(res.essay);
      void loadEssays();
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Photo essay generation failed.');
    } finally {
      setGenerating(false);
    }
  };

  if (authLoading) return <PageContainer><LoadingState rows={3} /></PageContainer>;
  if (!user) {
    return (
      <PageContainer maxWidth="prose">
        <EmptyState icon={<Images className="h-6 w-6" />} title="Sign in to use Photo Essay" description="Create structured visual sequences with honest descriptive visual cards." actionLabel="Sign in" onAction={() => navigate('/login')} />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold text-[#1B1B24]">Photo Essay</h1>
          <p className="text-sm text-[#464555]">Structured visual sequences with honest descriptive cards (no fabricated image URLs).</p>
        </div>
        {active && (
          <Button variant="secondary" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Print / Save PDF
          </Button>
        )}
      </div>

      {errorMsg && <div className="mb-4"><ErrorState message={errorMsg} /></div>}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-4">
          <Card variant="elevated" padding="md">
            <form onSubmit={handleGenerate} className="space-y-3">
              <Input label="Topic" required value={topicName} onChange={(e) => setTopicName(e.target.value)} placeholder="e.g., India's Monsoon Mechanism" />
              <Button type="submit" disabled={generating} className="w-full">
                <Sparkles className="h-4 w-4" /> {generating ? 'Creating...' : 'Generate Visual Essay'}
              </Button>
            </form>
          </Card>
          {essays.map((es) => (
            <button key={es._id} type="button" onClick={() => setActive(es)} className={`w-full rounded-[12px] border p-3 text-left text-sm cursor-pointer ${active?._id === es._id ? 'border-[#3525CD] bg-[#EEF2FF]' : 'border-[#C7C4D8] bg-white'}`}>
              <p className="font-medium truncate">{es.title}</p>
              <p className="text-xs text-[#464555]">{es.sections.length} panels</p>
            </button>
          ))}
        </div>

        <div className="lg:col-span-8 space-y-4">
          {active ? (
            active.sections.map((sec, idx) => (
              <Card key={sec.id || idx} variant="elevated" padding="md" className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-semibold text-[#1B1B24]">{idx + 1}. {sec.heading}</h2>
                  <Badge tone="neutral">Descriptive Visual Card</Badge>
                </div>
                <div className="rounded-[12px] border border-dashed border-[#C7C4D8] bg-[#F8F8FC] p-4 text-xs text-[#464555]">
                  <strong>Visual Description:</strong> {sec.visualDescription}
                </div>
                <p className="text-xs font-medium text-[#3525CD]">Caption: {sec.caption}</p>
                <p className="text-sm text-[#1B1B24]">{sec.explanation}</p>
              </Card>
            ))
          ) : (
            <EmptyState icon={<Images className="h-6 w-6" />} title="No photo essay selected" description="Generate a structured visual essay on the left." />
          )}
        </div>
      </div>
    </PageContainer>
  );
}
