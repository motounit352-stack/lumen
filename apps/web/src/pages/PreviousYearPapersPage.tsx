import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Archive, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiClientError, apiRequest } from '../lib/api';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Dialog } from '../components/ui/Dialog';
import { Input } from '../components/ui/Input';
import { PageContainer } from '../components/ui/PageContainer';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StateViews';

interface PastPaperDto {
  _id: string;
  title: string;
  boardOrCurriculum: string;
  classOrCourse: string;
  subjectName: string;
  year: number;
  questionsText: string;
  studentSolutions?: string;
}

export function PreviousYearPapersPage() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [papers, setPapers] = useState<PastPaperDto[]>([]);
  const [active, setActive] = useState<PastPaperDto | null>(null);
  const [solutions, setSolutions] = useState('');
  const [saving, setSaving] = useState(false);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [board, setBoard] = useState('CBSE');
  const [classOrCourse, setClassOrCourse] = useState('Class 12');
  const [subjectName, setSubjectName] = useState('');
  const [year, setYear] = useState(2024);
  const [questionsText, setQuestionsText] = useState('');
  const [rightsAttested, setRightsAttested] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const loadPapers = useCallback(async () => {
    if (!user) return;
    try {
      const res = await apiRequest<{ papers: PastPaperDto[] }>('/exam/past-papers');
      setPapers(res.papers);
      if (res.papers[0] && !active) {
        setActive(res.papers[0]);
        setSolutions(res.papers[0].studentSolutions ?? '');
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Unable to load past papers.');
    }
  }, [user, active]);

  useEffect(() => {
    if (user) void loadPapers();
  }, [user, loadPapers]);

  const handleUpload = async (e: FormEvent) => {
    e.preventDefault();
    if (!rightsAttested) return;
    setErrorMsg('');
    try {
      const res = await apiRequest<{ paper: PastPaperDto }>('/exam/past-papers', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          boardOrCurriculum: board.trim(),
          classOrCourse: classOrCourse.trim(),
          subjectName: subjectName.trim(),
          year,
          questionsText: questionsText.trim(),
          rightsAttested: true,
        }),
      });
      setUploadOpen(false);
      setActive(res.paper);
      setSolutions('');
      void loadPapers();
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Could not save paper.');
    }
  };

  const handleSaveSolutions = async () => {
    if (!active) return;
    setSaving(true);
    try {
      await apiRequest(`/exam/past-papers/${active._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ studentSolutions: solutions }),
      });
      void loadPapers();
    } finally {
      setSaving(false);
    }
  };

  if (authLoading) return <PageContainer><LoadingState rows={3} /></PageContainer>;
  if (!user) {
    return (
      <PageContainer maxWidth="prose">
        <EmptyState icon={<Archive className="h-6 w-6" />} title="Sign in to use Previous Year Papers" description="Organize and practise past question papers you have rights to use." actionLabel="Sign in" onAction={() => navigate('/login')} />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold text-[#1B1B24]">Previous Year Papers</h1>
          <p className="text-sm text-[#464555]">
            User-uploaded past papers (never falsely labeled Official unless verified).
          </p>
        </div>
        <Button onClick={() => setUploadOpen(true)}>
          <Plus className="h-4 w-4" /> Add Paper
        </Button>
      </div>

      {errorMsg && <div className="mb-4"><ErrorState message={errorMsg} /></div>}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-2.5">
          {papers.length === 0 ? (
            <EmptyState icon={<Archive className="h-5 w-5" />} title="No papers yet" description="Add a past paper you have rights to use." />
          ) : (
            papers.map((p) => (
              <button
                key={p._id}
                type="button"
                onClick={() => {
                  setActive(p);
                  setSolutions(p.studentSolutions ?? '');
                }}
                className={`w-full rounded-[12px] border p-3 text-left text-sm cursor-pointer ${
                  active?._id === p._id ? 'border-[#3525CD] bg-[#EEF2FF]' : 'border-[#C7C4D8] bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium truncate">{p.title}</p>
                  <Badge tone="neutral">{p.year}</Badge>
                </div>
                <p className="text-xs text-[#464555]">
                  {p.boardOrCurriculum} • {p.subjectName} • User-Uploaded
                </p>
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-8">
          {active ? (
            <Card variant="elevated" padding="lg" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-semibold text-[#1B1B24]">{active.title}</h2>
                  <p className="text-xs text-[#464555]">
                    {active.boardOrCurriculum} • {active.classOrCourse} • {active.subjectName} • {active.year}
                  </p>
                </div>
                <Badge tone="warning">User-Uploaded (Unverified)</Badge>
              </div>
              <div className="rounded-[12px] bg-[#F8F8FC] border border-[#E4E1EE] p-4 text-sm whitespace-pre-wrap max-h-72 overflow-y-auto">
                {active.questionsText}
              </div>
              <div>
                <label htmlFor="pyp-sol" className="mb-1 block text-sm font-medium">Your Practice Solutions</label>
                <textarea id="pyp-sol" rows={6} value={solutions} onChange={(e) => setSolutions(e.target.value)} placeholder="Write your solutions here..." className="w-full rounded-[10px] border border-[#C7C4D8] p-3 text-sm" />
              </div>
              <Button disabled={saving} onClick={handleSaveSolutions}>
                {saving ? 'Saving...' : 'Save Solutions'}
              </Button>
            </Card>
          ) : (
            <EmptyState icon={<Archive className="h-6 w-6" />} title="Select or add a paper" description="Choose a paper on the left to practise solving questions." />
          )}
        </div>
      </div>

      <Dialog open={uploadOpen} onClose={() => setUploadOpen(false)} title="Add Past Question Paper">
        <form onSubmit={handleUpload} className="space-y-3">
          <Input label="Title" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Physics Sample Paper 2024" />
          <div className="grid grid-cols-2 gap-2">
            <Input label="Board / University" required value={board} onChange={(e) => setBoard(e.target.value)} />
            <Input label="Class / Course" required value={classOrCourse} onChange={(e) => setClassOrCourse(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Input label="Subject" required value={subjectName} onChange={(e) => setSubjectName(e.target.value)} />
            <Input label="Year" type="number" min={1990} max={2100} required value={year} onChange={(e) => setYear(Number(e.target.value) || 2024)} />
          </div>
          <textarea rows={4} required placeholder="Paste paper questions here..." value={questionsText} onChange={(e) => setQuestionsText(e.target.value)} className="w-full rounded-[10px] border border-[#C7C4D8] p-3 text-sm" />
          <label className="flex items-start gap-2 text-xs text-[#464555] cursor-pointer">
            <input type="checkbox" checked={rightsAttested} onChange={(e) => setRightsAttested(e.target.checked)} className="mt-0.5" />
            <span>I confirm I have permission/rights to use this question paper for personal study.</span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setUploadOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={!rightsAttested}>Save Paper</Button>
          </div>
        </form>
      </Dialog>
    </PageContainer>
  );
}
