import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { NotebookPen, Scale, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiClientError, apiRequest } from '../lib/api';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { PageContainer } from '../components/ui/PageContainer';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StateViews';
import { Tabs } from '../components/ui/Tabs';

interface CompareGlossaryData {
  title: string;
  similarities?: string[];
  differences?: Array<{ criterion: string; conceptA: string; conceptB: string }>;
  glossaryTerms?: Array<{ term: string; definition: string; example: string }>;
}

export function CompareGlossaryPage() {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading } = useAuth();
  const [mode, setMode] = useState<'compare' | 'glossary'>('compare');
  const [conceptA, setConceptA] = useState('');
  const [conceptB, setConceptB] = useState('');
  const [subjectName, setSubjectName] = useState('');
  const [language, setLanguage] = useState<'english' | 'hindi' | 'hinglish'>(
    profile?.preferredLanguage ?? 'english',
  );
  const [data, setData] = useState<CompareGlossaryData | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await apiRequest<{ result: CompareGlossaryData }>('/exam/compare-glossary', {
        method: 'POST',
        body: JSON.stringify({
          mode,
          conceptA: conceptA.trim(),
          conceptB: mode === 'compare' ? conceptB.trim() : undefined,
          subjectName: subjectName.trim() || undefined,
          language,
        }),
      });
      setData(res.result);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Generation failed.');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) return <PageContainer><LoadingState rows={3} /></PageContainer>;
  if (!user) {
    return (
      <PageContainer maxWidth="prose">
        <EmptyState icon={<Scale className="h-6 w-6" />} title="Sign in to use Compare & Glossary" description="Compare confusing concepts side by side and build subject glossaries." actionLabel="Sign in" onAction={() => navigate('/login')} />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[#1B1B24]">Compare & Glossary</h1>
          <p className="text-sm text-[#464555]">Side-by-side concept comparisons and subject glossaries.</p>
        </div>
        <Tabs<'compare' | 'glossary'>
          ariaLabel="Mode"
          activeId={mode}
          onChange={(m) => { setMode(m); setData(null); }}
          items={[
            { id: 'compare', label: 'Compare Concepts' },
            { id: 'glossary', label: 'Subject Glossary' },
          ]}
        />
      </div>

      {errorMsg && <div className="mb-4"><ErrorState message={errorMsg} /></div>}

      <Card variant="elevated" padding="md" className="mb-6">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-4 items-end">
          <Input
            label={mode === 'compare' ? 'Concept A' : 'Topic / Chapter'}
            required
            value={conceptA}
            onChange={(e) => setConceptA(e.target.value)}
            placeholder={mode === 'compare' ? 'e.g., Mitosis' : 'e.g., Electrostatics'}
          />
          {mode === 'compare' && (
            <Input
              label="Concept B"
              required
              value={conceptB}
              onChange={(e) => setConceptB(e.target.value)}
              placeholder="e.g., Meiosis"
            />
          )}
          <Input label="Subject (optional)" value={subjectName} onChange={(e) => setSubjectName(e.target.value)} placeholder="Biology" />
          <div className="flex gap-2">
            <select aria-label="Language" value={language} onChange={(e) => setLanguage(e.target.value as 'english' | 'hindi' | 'hinglish')} className="h-10 rounded-[10px] border border-[#C7C4D8] px-2.5 text-sm">
              <option value="english">English</option>
              <option value="hindi">Hindi</option>
              <option value="hinglish">Hinglish</option>
            </select>
            <Button type="submit" disabled={loading}>
              <Sparkles className="h-4 w-4" /> {loading ? '...' : 'Go'}
            </Button>
          </div>
        </form>
      </Card>

      {data && (
        <Card variant="elevated" padding="lg" className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-[#1B1B24]">{data.title}</h2>
            <Button
              size="sm"
              variant="soft"
              onClick={() =>
                navigate('/smart-notes', {
                  state: {
                    prefillNote: {
                      title: data.title,
                      content: JSON.stringify(data, null, 2),
                      subjectName: subjectName || undefined,
                    },
                  },
                })
              }
            >
              <NotebookPen className="h-3.5 w-3.5" /> Save to Smart Notes
            </Button>
          </div>

          {data.similarities && data.similarities.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-[#3525CD]">Similarities</h3>
              <ul className="mt-1 list-disc pl-5 text-sm text-[#1B1B24]">
                {data.similarities.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </div>
          )}

          {data.differences && data.differences.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-[#F3F2FA] border-b border-[#C7C4D8]">
                    <th className="p-2.5 font-semibold">Criterion</th>
                    <th className="p-2.5 font-semibold">{conceptA}</th>
                    <th className="p-2.5 font-semibold">{conceptB}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E1EE]">
                  {data.differences.map((d, i) => (
                    <tr key={i}>
                      <td className="p-2.5 font-medium">{d.criterion}</td>
                      <td className="p-2.5">{d.conceptA}</td>
                      <td className="p-2.5">{d.conceptB}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {data.glossaryTerms && data.glossaryTerms.length > 0 && (
            <div className="space-y-2.5">
              {data.glossaryTerms.map((g, i) => (
                <div key={i} className="rounded-[10px] border border-[#E4E1EE] bg-[#F8F8FC] p-3 text-sm">
                  <p className="font-semibold text-[#3525CD]">{g.term}</p>
                  <p className="mt-0.5 text-[#1B1B24]">{g.definition}</p>
                  <p className="mt-1 text-xs text-[#464555]">Example: {g.example}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </PageContainer>
  );
}
