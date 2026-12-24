import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Archive,
  ClipboardCheck,
  Layers,
  NotebookPen,
  Pin,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiClientError, apiRequest } from '../lib/api';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Dialog } from '../components/ui/Dialog';
import { Input } from '../components/ui/Input';
import { PageContainer } from '../components/ui/PageContainer';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StateViews';

interface NoteDto {
  id: string;
  title: string;
  content: string;
  subjectName?: string;
  topicName?: string;
  folder?: string;
  tags: string[];
  pinned: boolean;
  favourite: boolean;
  archived: boolean;
  sourceType: 'manual' | 'doubt_box' | 'summary' | 'ai_generated';
  createdAt: string;
  updatedAt: string;
}

type NoteFormat =
  | 'short_notes'
  | 'detailed_notes'
  | 'exam_revision'
  | 'important_points'
  | 'definitions_terms'
  | 'formula_summary';

export function SmartNotesPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, profile, loading: authLoading } = useAuth();

  const [notes, setNotes] = useState<NoteDto[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [showArchived, setShowArchived] = useState(false);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [subjectName, setSubjectName] = useState('');
  const [topicName, setTopicName] = useState('');
  const [tagsText, setTagsText] = useState('');

  const [loading, setLoading] = useState(false);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiSourceText, setAiSourceText] = useState('');
  const [aiFormat, setAiFormat] = useState<NoteFormat>('short_notes');
  const [aiGenerating, setAiGenerating] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<NoteDto | null>(null);

  const selectedNote = notes.find((n) => n.id === selectedId) ?? null;

  const loadNotes = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (subjectFilter) params.set('subjectName', subjectFilter);
      params.set('archived', String(showArchived));

      const res = await apiRequest<{ notes: NoteDto[] }>(`/notes?${params.toString()}`);
      setNotes(res.notes);
      if (res.notes.length > 0 && !selectedId) {
        const first = res.notes[0];
        setSelectedId(first.id);
        setTitle(first.title);
        setContent(first.content);
        setSubjectName(first.subjectName ?? '');
        setTopicName(first.topicName ?? '');
        setTagsText(first.tags.join(', '));
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Unable to load notes.');
    } finally {
      setLoading(false);
    }
  }, [user, search, subjectFilter, showArchived, selectedId]);

  useEffect(() => {
    if (user) void loadNotes();
  }, [user, loadNotes]);

  // Handle Doubt Box -> Save as Note navigation state
  useEffect(() => {
    const state = location.state as {
      prefillNote?: {
        title: string;
        content: string;
        subjectName?: string;
        topicName?: string;
        sourceReferenceId?: string;
      };
    } | null;
    if (!user || !state?.prefillNote) return;

    const createFromDoubt = async () => {
      try {
        const res = await apiRequest<{ note: NoteDto }>('/notes', {
          method: 'POST',
          body: JSON.stringify({
            ...state.prefillNote,
            sourceType: 'doubt_box',
          }),
        });
        setNotes((prev) => [res.note, ...prev]);
        selectNote(res.note);
        navigate('/smart-notes', { replace: true, state: null });
      } catch (err) {
        setErrorMsg(err instanceof ApiClientError ? err.message : 'Could not save Doubt Box note.');
      }
    };
    void createFromDoubt();
  }, [user, location.state, navigate]);

  const selectNote = (note: NoteDto) => {
    setSelectedId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setSubjectName(note.subjectName ?? '');
    setTopicName(note.topicName ?? '');
    setTagsText(note.tags.join(', '));
    setSaveState('idle');
  };

  const handleCreateManual = async () => {
    setErrorMsg('');
    try {
      const res = await apiRequest<{ note: NoteDto }>('/notes', {
        method: 'POST',
        body: JSON.stringify({
          title: 'Untitled Study Note',
          content: 'Write your key concepts, formulas, or revision summary here...',
          subjectName: subjectFilter || undefined,
          sourceType: 'manual',
        }),
      });
      setNotes((prev) => [res.note, ...prev]);
      selectNote(res.note);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Could not create note.');
    }
  };

  const persistCurrentEdits = useCallback(
    async (noteId: string) => {
      if (!title.trim() || !content.trim()) return;
      setSaveState('saving');
      try {
        const tags = tagsText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean);
        const res = await apiRequest<{ note: NoteDto }>(`/notes/${noteId}`, {
          method: 'PATCH',
          body: JSON.stringify({
            title: title.trim(),
            content,
            subjectName: subjectName || undefined,
            topicName: topicName || undefined,
            tags,
          }),
        });
        setNotes((prev) => prev.map((n) => (n.id === res.note.id ? res.note : n)));
        setSaveState('saved');
      } catch {
        setSaveState('error');
      }
    },
    [title, content, subjectName, topicName, tagsText],
  );

  // Debounced autosave
  useEffect(() => {
    if (!selectedNote) return;
    const dirty =
      title !== selectedNote.title ||
      content !== selectedNote.content ||
      subjectName !== (selectedNote.subjectName ?? '') ||
      topicName !== (selectedNote.topicName ?? '') ||
      tagsText !== selectedNote.tags.join(', ');

    if (!dirty) return;
    const timer = setTimeout(() => {
      void persistCurrentEdits(selectedNote.id);
    }, 900);
    return () => clearTimeout(timer);
  }, [selectedNote, title, content, subjectName, topicName, tagsText, persistCurrentEdits]);

  const toggleFlag = async (
    note: NoteDto,
    field: 'pinned' | 'favourite' | 'archived',
  ) => {
    try {
      const res = await apiRequest<{ note: NoteDto }>(`/notes/${note.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ [field]: !note[field] }),
      });
      setNotes((prev) => prev.map((n) => (n.id === res.note.id ? res.note : n)));
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Update failed.');
    }
  };

  const handleGenerateAINote = async (e: FormEvent) => {
    e.preventDefault();
    if (aiSourceText.trim().length < 2) return;
    setAiGenerating(true);
    setErrorMsg('');
    try {
      const res = await apiRequest<{
        draft: {
          title: string;
          content: string;
          tags: string[];
          subjectName?: string;
          topicName?: string;
        };
      }>('/notes/generate', {
        method: 'POST',
        body: JSON.stringify({
          sourceText: aiSourceText.trim(),
          format: aiFormat,
          subjectName: subjectFilter || undefined,
        }),
      });

      const saved = await apiRequest<{ note: NoteDto }>('/notes', {
        method: 'POST',
        body: JSON.stringify({
          title: res.draft.title,
          content: res.draft.content,
          tags: res.draft.tags,
          subjectName: res.draft.subjectName,
          topicName: res.draft.topicName,
          sourceType: 'ai_generated',
        }),
      });
      setNotes((prev) => [saved.note, ...prev]);
      selectNote(saved.note);
      setAiModalOpen(false);
      setAiSourceText('');
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'AI note generation failed.');
    } finally {
      setAiGenerating(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/notes/${deleteTarget.id}`, { method: 'DELETE' });
      const remaining = notes.filter((n) => n.id !== deleteTarget.id);
      setNotes(remaining);
      if (selectedId === deleteTarget.id) {
        if (remaining[0]) selectNote(remaining[0]);
        else setSelectedId(null);
      }
      setDeleteTarget(null);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Delete failed.');
    }
  };

  if (authLoading) return <PageContainer><LoadingState rows={4} /></PageContainer>;
  if (!user) {
    return (
      <PageContainer maxWidth="prose">
        <EmptyState
          icon={<NotebookPen className="h-6 w-6" />}
          title="Sign in to use Smart Notes"
          description="Save Doubt Box explanations, write structured study notes, and convert them into Flashcards or Quizzes."
          actionLabel="Sign in"
          onAction={() => navigate('/login')}
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#1B1B24]">Smart Notes</h1>
          <p className="text-sm text-[#464555]">
            Organize notes, save Doubt Box answers, and generate flashcards or quizzes.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="soft" onClick={() => setAiModalOpen(true)}>
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Generate AI Note
          </Button>
          <Button onClick={handleCreateManual}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Note
          </Button>
        </div>
      </div>

      {errorMsg && <div className="mb-4"><ErrorState message={errorMsg} onRetry={loadNotes} /></div>}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Note List & Filters */}
        <div className="lg:col-span-4 space-y-3">
          <Card variant="elevated" padding="sm" className="space-y-2.5">
            <Input
              placeholder="Search title, content, or tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leadingIcon={<Search className="h-4 w-4" />}
            />
            <div className="flex items-center gap-2">
              <select
                aria-label="Filter by subject"
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className="h-9 flex-1 rounded-[8px] border border-[#C7C4D8] bg-white px-2.5 text-xs"
              >
                <option value="">All Subjects</option>
                {(profile?.subjects ?? []).map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <Button
                size="sm"
                variant={showArchived ? 'primary' : 'secondary'}
                onClick={() => setShowArchived((v) => !v)}
              >
                <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                {showArchived ? 'Archived' : 'Active'}
              </Button>
            </div>
          </Card>

          {loading ? (
            <LoadingState rows={3} />
          ) : notes.length === 0 ? (
            <EmptyState
              icon={<NotebookPen className="h-5 w-5" />}
              title="No notes found"
              description="Create a manual note, generate one with AI, or save an explanation from Doubt Box."
              actionLabel="Create Note"
              onAction={handleCreateManual}
            />
          ) : (
            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
              {notes.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => selectNote(n)}
                  className={`w-full rounded-[12px] border p-3.5 text-left transition-colors cursor-pointer ${
                    n.id === selectedId
                      ? 'border-[#3525CD] bg-[#EEF2FF]/60'
                      : 'border-[#C7C4D8]/80 bg-white hover:bg-[#F3F2FA]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-[#1B1B24] truncate">{n.title}</p>
                    <div className="flex items-center gap-1 shrink-0">
                      {n.pinned && <Pin className="h-3.5 w-3.5 text-[#3525CD]" />}
                      {n.favourite && <Star className="h-3.5 w-3.5 text-[#B45309]" />}
                    </div>
                  </div>
                  <p className="mt-1 text-xs text-[#464555] line-clamp-2">{n.content}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {n.subjectName && <Badge tone="primary">{n.subjectName}</Badge>}
                    {n.sourceType === 'doubt_box' && <Badge tone="ai">From Doubt Box</Badge>}
                    {n.sourceType === 'ai_generated' && <Badge tone="ai">AI Draft</Badge>}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Editor */}
        <div className="lg:col-span-8">
          {selectedNote ? (
            <Card variant="elevated" padding="lg" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E1EE] pb-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Button
                    size="sm"
                    variant={selectedNote.pinned ? 'soft' : 'ghost'}
                    onClick={() => void toggleFlag(selectedNote, 'pinned')}
                  >
                    <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                    {selectedNote.pinned ? 'Pinned' : 'Pin'}
                  </Button>
                  <Button
                    size="sm"
                    variant={selectedNote.favourite ? 'soft' : 'ghost'}
                    onClick={() => void toggleFlag(selectedNote, 'favourite')}
                  >
                    <Star className="h-3.5 w-3.5" aria-hidden="true" />
                    {selectedNote.favourite ? 'Favourited' : 'Favourite'}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => void toggleFlag(selectedNote, 'archived')}
                  >
                    <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                    {selectedNote.archived ? 'Unarchive' : 'Archive'}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setDeleteTarget(selectedNote)}
                    className="text-[#BA1A1A]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Delete
                  </Button>
                </div>

                <span className="text-xs text-[#464555]">
                  {saveState === 'saving'
                    ? 'Saving...'
                    : saveState === 'saved'
                      ? 'Saved'
                      : saveState === 'error'
                        ? 'Save failed'
                        : `Updated ${new Date(selectedNote.updatedAt).toLocaleDateString()}`}
                </span>
              </div>

              <Input
                label="Note title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Input
                  label="Subject"
                  placeholder="e.g., Physics"
                  value={subjectName}
                  onChange={(e) => setSubjectName(e.target.value)}
                />
                <Input
                  label="Topic"
                  placeholder="e.g., Electrostatics"
                  value={topicName}
                  onChange={(e) => setTopicName(e.target.value)}
                />
                <Input
                  label="Tags (comma separated)"
                  placeholder="ncert, formulas"
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="note-content" className="mb-1.5 block text-sm font-medium text-[#1B1B24]">
                  Note content
                </label>
                <textarea
                  id="note-content"
                  rows={12}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full rounded-[12px] border border-[#C7C4D8] bg-[#F8F8FC] p-3.5 text-sm leading-relaxed text-[#1B1B24] focus:border-[#3525CD] focus:bg-white"
                />
              </div>

              {/* Connected Workflow Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E4E1EE] pt-4">
                <span className="text-xs text-[#464555]">
                  Created {new Date(selectedNote.createdAt).toLocaleString()}
                </span>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="soft"
                    onClick={() =>
                      navigate('/flashcards', {
                        state: {
                          generateFromNote: {
                            noteId: selectedNote.id,
                            subjectName: selectedNote.subjectName,
                            topicName: selectedNote.topicName,
                          },
                        },
                      })
                    }
                  >
                    <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                    Generate Flashcards
                  </Button>
                  <Button
                    size="sm"
                    variant="soft"
                    onClick={() =>
                      navigate('/quiz-tests', {
                        state: {
                          generateFromNote: {
                            noteId: selectedNote.id,
                            subjectName: selectedNote.subjectName,
                            topicName: selectedNote.topicName,
                          },
                        },
                      })
                    }
                  >
                    <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Generate Quiz
                  </Button>
                </div>
              </div>
            </Card>
          ) : (
            <EmptyState
              icon={<NotebookPen className="h-6 w-6" />}
              title="Select or create a note"
              description="Choose a note from the list or start a new one to edit and connect to Flashcards or Quizzes."
              actionLabel="New Note"
              onAction={handleCreateManual}
            />
          )}
        </div>
      </div>

      {/* AI Note Generator Dialog */}
      <Dialog
        open={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        title="Generate AI Study Note"
        description="Enter a topic, question, or explanation. Generated notes remain editable."
      >
        <form onSubmit={handleGenerateAINote} className="space-y-4">
          <div>
            <label htmlFor="ai-note-format" className="mb-1.5 block text-sm font-medium">
              Note format
            </label>
            <select
              id="ai-note-format"
              value={aiFormat}
              onChange={(e) => setAiFormat(e.target.value as NoteFormat)}
              className="h-10 w-full rounded-[10px] border border-[#C7C4D8] bg-white px-3 text-sm"
            >
              <option value="short_notes">Short Notes</option>
              <option value="detailed_notes">Detailed Notes</option>
              <option value="exam_revision">Exam Revision Notes</option>
              <option value="important_points">Important Points</option>
              <option value="definitions_terms">Definitions & Key Terms</option>
              <option value="formula_summary">Formula Summary</option>
            </select>
          </div>
          <textarea
            rows={5}
            required
            placeholder="e.g., Faraday's laws of electromagnetic induction and Lenz's law..."
            value={aiSourceText}
            onChange={(e) => setAiSourceText(e.target.value)}
            className="w-full rounded-[10px] border border-[#C7C4D8] p-3 text-sm"
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setAiModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={aiGenerating}>
              {aiGenerating ? 'Generating...' : 'Generate & Save'}
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete note?"
        description="This permanently deletes the selected note."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDeleteConfirm}>Delete</Button>
          </>
        }
      >
        <p className="text-sm text-[#464555]">
          Delete <strong>{deleteTarget?.title}</strong>?
        </p>
      </Dialog>
    </PageContainer>
  );
}
