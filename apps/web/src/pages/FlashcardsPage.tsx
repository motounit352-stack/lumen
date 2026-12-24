import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Layers,
  Plus,
  RotateCw,
  Shuffle,
  Sparkles,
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

interface FlashcardDto {
  id: string;
  setId: string;
  setTitle: string;
  subjectName?: string;
  topicName?: string;
  front: string;
  back: string;
  reviewStatus: 'new' | 'learning' | 'reviewed';
  lastConfidence?: 'again' | 'hard' | 'good' | 'easy';
  reviewCount: number;
  intervalDays: number;
  dueAt?: string;
}

interface DeckDto {
  setId: string;
  setTitle: string;
  subjectName?: string;
  topicName?: string;
  totalCards: number;
  dueCards: number;
  knownCards: number;
  difficultCards: number;
  cards: FlashcardDto[];
}

export function FlashcardsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading: authLoading } = useAuth();

  const [decks, setDecks] = useState<DeckDto[]>([]);
  const [activeDeckId, setActiveDeckId] = useState<string | null>(null);
  const [studyCards, setStudyCards] = useState<FlashcardDto[]>([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Manual create modal
  const [createOpen, setCreateOpen] = useState(false);
  const [newDeckTitle, setNewDeckTitle] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');

  // AI draft generator modal
  const [aiOpen, setAiOpen] = useState(false);
  const [aiSource, setAiSource] = useState('');
  const [aiNoteId, setAiNoteId] = useState<string | undefined>(undefined);
  const [aiCount, setAiCount] = useState(6);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiDraft, setAiDraft] = useState<{
    setTitle: string;
    subjectName?: string;
    topicName?: string;
    sourceNoteId?: string;
    cards: Array<{ front: string; back: string }>;
  } | null>(null);

  const loadDecks = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await apiRequest<{ decks: DeckDto[] }>('/flashcards/decks');
      setDecks(res.decks);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Unable to load flashcards.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) void loadDecks();
  }, [user, loadDecks]);

  // Handle Smart Notes / Doubt Box -> Generate Flashcards
  useEffect(() => {
    const state = location.state as {
      generateFromNote?: { noteId: string; subjectName?: string; topicName?: string };
      generateFromText?: { sourceText: string; subjectName?: string };
    } | null;
    if (!user || !state) return;

    if (state.generateFromNote) {
      setAiNoteId(state.generateFromNote.noteId);
      setAiSource('');
      setAiOpen(true);
      navigate('/flashcards', { replace: true, state: null });
    } else if (state.generateFromText) {
      setAiNoteId(undefined);
      setAiSource(state.generateFromText.sourceText);
      setAiOpen(true);
      navigate('/flashcards', { replace: true, state: null });
    }
  }, [user, location.state, navigate]);

  const activeDeck = decks.find((d) => d.setId === activeDeckId) ?? null;

  const startStudying = (deck: DeckDto) => {
    setActiveDeckId(deck.setId);
    setStudyCards(deck.cards);
    setCardIndex(0);
    setFlipped(false);
  };

  const shuffleStudyCards = () => {
    setStudyCards((prev) => {
      const copy = [...prev];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    });
    setCardIndex(0);
    setFlipped(false);
  };

  const handleRateCard = async (confidence: 'again' | 'hard' | 'good' | 'easy') => {
    const current = studyCards[cardIndex];
    if (!current) return;
    try {
      const res = await apiRequest<{ card: FlashcardDto }>(
        `/flashcards/cards/${current.id}/review`,
        {
          method: 'POST',
          body: JSON.stringify({ confidence }),
        },
      );
      setStudyCards((prev) => prev.map((c) => (c.id === res.card.id ? res.card : c)));
      void loadDecks();
      setFlipped(false);
      setCardIndex((idx) => (idx + 1 < studyCards.length ? idx + 1 : 0));
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to save review.');
    }
  };

  const handleDeleteCard = async (cardId: string) => {
    try {
      await apiRequest(`/flashcards/cards/${cardId}`, { method: 'DELETE' });
      const remaining = studyCards.filter((c) => c.id !== cardId);
      setStudyCards(remaining);
      setCardIndex(0);
      setFlipped(false);
      if (remaining.length === 0) setActiveDeckId(null);
      void loadDecks();
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Could not delete card.');
    }
  };

  const handleCreateManualSet = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/flashcards/sets', {
        method: 'POST',
        body: JSON.stringify({
          setTitle: newDeckTitle.trim(),
          subjectName: newSubject.trim() || undefined,
          cards: [{ front: newFront.trim(), back: newBack.trim() }],
        }),
      });
      setCreateOpen(false);
      setNewDeckTitle('');
      setNewSubject('');
      setNewFront('');
      setNewBack('');
      void loadDecks();
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to create deck.');
    }
  };

  const handleGenerateDrafts = async (e: FormEvent) => {
    e.preventDefault();
    setAiGenerating(true);
    setErrorMsg('');
    try {
      const res = await apiRequest<{
        draft: {
          setTitle: string;
          subjectName?: string;
          topicName?: string;
          sourceNoteId?: string;
          cards: Array<{ front: string; back: string }>;
        };
      }>('/flashcards/generate', {
        method: 'POST',
        body: JSON.stringify({
          ...(aiNoteId ? { noteId: aiNoteId } : { sourceText: aiSource.trim() }),
          count: aiCount,
        }),
      });
      setAiDraft(res.draft);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'AI flashcard generation failed.');
    } finally {
      setAiGenerating(false);
    }
  };

  const handleSaveAiDraft = async () => {
    if (!aiDraft || aiDraft.cards.length === 0) return;
    try {
      await apiRequest('/flashcards/sets', {
        method: 'POST',
        body: JSON.stringify(aiDraft),
      });
      setAiDraft(null);
      setAiOpen(false);
      setAiSource('');
      setAiNoteId(undefined);
      void loadDecks();
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Could not save flashcard deck.');
    }
  };

  if (authLoading) return <PageContainer><LoadingState rows={4} /></PageContainer>;
  if (!user) {
    return (
      <PageContainer maxWidth="prose">
        <EmptyState
          icon={<Layers className="h-6 w-6" />}
          title="Sign in to use Flashcards"
          description="Build active-recall decks manually or from Smart Notes with interval-based review scheduling."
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
          <h1 className="text-2xl font-semibold text-[#1B1B24]">Flashcards</h1>
          <p className="text-sm text-[#464555]">
            Active recall decks with basic interval-based spaced repetition.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="soft" onClick={() => setAiOpen(true)}>
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Generate with AI
          </Button>
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Deck
          </Button>
        </div>
      </div>

      {errorMsg && <div className="mb-4"><ErrorState message={errorMsg} onRetry={loadDecks} /></div>}

      {activeDeck && studyCards.length > 0 ? (
        <div className="mx-auto max-w-2xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button variant="secondary" size="sm" onClick={() => setActiveDeckId(null)}>
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              All Decks
            </Button>
            <div className="text-sm font-medium text-[#1B1B24]">
              {activeDeck.setTitle} •{' '}
              <span className="tabular-nums text-[#464555]">
                Card {cardIndex + 1} of {studyCards.length}
              </span>
            </div>
            <div className="flex gap-1.5">
              <Button variant="secondary" size="sm" onClick={shuffleStudyCards}>
                <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
                Shuffle
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-[#BA1A1A]"
                onClick={() => void handleDeleteCard(studyCards[cardIndex].id)}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="w-full min-h-[260px] rounded-[20px] border border-[#C7C4D8] bg-white p-8 text-center shadow-[0_4px_12px_rgba(27,27,36,0.06)] transition-transform duration-150 cursor-pointer flex flex-col items-center justify-center"
          >
            <Badge tone={flipped ? 'ai' : 'primary'}>
              {flipped ? 'Back (Answer)' : 'Front (Prompt)'}
            </Badge>
            <p className="mt-4 text-lg font-medium text-[#1B1B24] whitespace-pre-wrap">
              {flipped ? studyCards[cardIndex].back : studyCards[cardIndex].front}
            </p>
            <p className="mt-6 text-xs text-[#6E6C7E]">Click card to flip</p>
          </button>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setFlipped(false);
                setCardIndex((i) => (i - 1 + studyCards.length) % studyCards.length);
              }}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Previous
            </Button>

            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" className="text-[#BA1A1A]" onClick={() => void handleRateCard('again')}>
                Again
              </Button>
              <Button size="sm" variant="secondary" className="text-[#B45309]" onClick={() => void handleRateCard('hard')}>
                Hard
              </Button>
              <Button size="sm" variant="soft" onClick={() => void handleRateCard('good')}>
                Good
              </Button>
              <Button size="sm" onClick={() => void handleRateCard('easy')}>
                Easy
              </Button>
            </div>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setFlipped(false);
                setCardIndex((i) => (i + 1) % studyCards.length);
              }}
            >
              Next
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      ) : loading ? (
        <LoadingState rows={3} />
      ) : decks.length === 0 ? (
        <EmptyState
          icon={<Layers className="h-6 w-6" />}
          title="No flashcard decks yet"
          description="Create a deck manually or generate cards from any topic or saved Smart Note."
          actionLabel="Generate with AI"
          onAction={() => setAiOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {decks.map((deck) => (
            <Card key={deck.setId} variant="interactive" padding="md" className="flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  {deck.subjectName ? <Badge tone="primary">{deck.subjectName}</Badge> : <span />}
                  <Badge tone={deck.dueCards > 0 ? 'warning' : 'success'}>
                    {deck.dueCards} due
                  </Badge>
                </div>
                <h2 className="mt-3 text-base font-semibold text-[#1B1B24]">{deck.setTitle}</h2>
                <p className="mt-1 text-xs text-[#464555] tabular-nums">
                  {deck.totalCards} cards • {deck.knownCards} known • {deck.difficultCards} difficult
                </p>
              </div>

              <Button className="mt-4 w-full" size="sm" onClick={() => startStudying(deck)}>
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                Study Deck
              </Button>
            </Card>
          ))}
        </div>
      )}

      {/* Manual Deck Modal */}
      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Flashcard Deck"
      >
        <form onSubmit={handleCreateManualSet} className="space-y-3.5">
          <Input
            label="Deck title"
            required
            value={newDeckTitle}
            onChange={(e) => setNewDeckTitle(e.target.value)}
            placeholder="e.g., Organic Chemistry — Named Reactions"
          />
          <Input
            label="Subject (optional)"
            value={newSubject}
            onChange={(e) => setNewSubject(e.target.value)}
            placeholder="Chemistry"
          />
          <Input
            label="Card 1 — Front"
            required
            value={newFront}
            onChange={(e) => setNewFront(e.target.value)}
          />
          <Input
            label="Card 1 — Back"
            required
            value={newBack}
            onChange={(e) => setNewBack(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit">Create Deck</Button>
          </div>
        </form>
      </Dialog>

      {/* AI Flashcards Modal with Editable Preview */}
      <Dialog
        open={aiOpen}
        onClose={() => {
          setAiOpen(false);
          setAiDraft(null);
        }}
        title="Generate Flashcards with AI"
        description={
          aiNoteId
            ? 'Generating cards from your selected Smart Note.'
            : 'Enter a topic or paste study text. Review and edit drafts before saving.'
        }
      >
        {!aiDraft ? (
          <form onSubmit={handleGenerateDrafts} className="space-y-4">
            {!aiNoteId && (
              <textarea
                rows={4}
                required
                placeholder="Enter a topic or paste explanation..."
                value={aiSource}
                onChange={(e) => setAiSource(e.target.value)}
                className="w-full rounded-[10px] border border-[#C7C4D8] p-3 text-sm"
              />
            )}
            <Input
              label="Number of cards"
              type="number"
              min={1}
              max={20}
              value={aiCount}
              onChange={(e) => setAiCount(Number(e.target.value) || 6)}
            />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setAiOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={aiGenerating}>
                {aiGenerating ? 'Generating...' : 'Generate Drafts'}
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-3">
            <Input
              label="Deck title"
              value={aiDraft.setTitle}
              onChange={(e) => setAiDraft({ ...aiDraft, setTitle: e.target.value })}
            />
            <div className="max-h-60 space-y-2 overflow-y-auto">
              {aiDraft.cards.map((card, idx) => (
                <div key={idx} className="rounded-[10px] border border-[#E4E1EE] p-2.5 space-y-1.5">
                  <Input
                    value={card.front}
                    onChange={(e) => {
                      const next = [...aiDraft.cards];
                      next[idx] = { ...next[idx], front: e.target.value };
                      setAiDraft({ ...aiDraft, cards: next });
                    }}
                  />
                  <Input
                    value={card.back}
                    onChange={(e) => {
                      const next = [...aiDraft.cards];
                      next[idx] = { ...next[idx], back: e.target.value };
                      setAiDraft({ ...aiDraft, cards: next });
                    }}
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => setAiDraft(null)}>Back</Button>
              <Button onClick={handleSaveAiDraft}>Save Deck</Button>
            </div>
          </div>
        )}
      </Dialog>
    </PageContainer>
  );
}
