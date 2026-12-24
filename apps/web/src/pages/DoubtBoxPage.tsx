import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  Copy,
  Edit2,
  History,
  Layers,
  MessageCircleQuestion,
  Mic,
  MicOff,
  NotebookPen,
  Plus,
  RotateCw,
  Search,
  Send,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiClientError, apiRequest } from '../lib/api';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Dialog } from '../components/ui/Dialog';
import { Input } from '../components/ui/Input';
import { PageContainer } from '../components/ui/PageContainer';
import { EmptyState, LoadingState } from '../components/ui/StateViews';

type Language = 'english' | 'hindi' | 'hinglish';
type ExplanationFormat =
  | 'simple'
  | 'step_by_step'
  | 'detailed'
  | 'example_based'
  | 'exam_oriented'
  | 'revision_summary';

interface ConversationDto {
  id: string;
  title: string;
  subjectName?: string;
  topicName?: string;
  language: Language;
  explanationFormat: ExplanationFormat;
  lastMessageAt: string;
}

interface StructuredBlocks {
  directAnswer?: string;
  conceptExplanation?: string;
  steps?: string[];
  example?: string;
  keyPoints?: string[];
  suggestedFollowUp?: string;
}

interface MessageDto {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
  status: 'completed' | 'error';
  explanationFormat?: ExplanationFormat;
  structuredBlocks?: StructuredBlocks;
  suggestedFollowUps: string[];
  provenanceTag: 'general_ai' | 'source_grounded' | 'user_input';
  createdAt: string;
}

interface UsageSummary {
  usedToday: number;
  dailyLimit: number;
  remainingToday: number;
  tier: 'free' | 'premium';
}

const FORMAT_LABELS: Record<ExplanationFormat, string> = {
  step_by_step: 'Step-by-Step',
  simple: 'Simple Explanation',
  detailed: 'Detailed',
  example_based: 'Example-Based',
  exam_oriented: 'Exam-Oriented',
  revision_summary: 'Revision Summary',
};

const STARTER_PROMPTS = [
  {
    label: 'Physics (Step-by-Step)',
    question:
      'A 5 kg block slides down a 30° rough inclined plane with μ = 0.2. Find its acceleration step by step.',
  },
  {
    label: 'Hinglish Concept',
    question:
      'Aldol condensation reaction ko simple Hinglish mein example ke saath samjhao.',
  },
  {
    label: 'Calculus',
    question: 'Explain integration by parts with an example and common mistakes to avoid.',
  },
];

export function DoubtBoxPage() {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading } = useAuth();

  const [conversations, setConversations] = useState<ConversationDto[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageDto[]>([]);
  const [usage, setUsage] = useState<UsageSummary | null>(null);
  const [listening, setListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const voiceSupported =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const toggleVoiceInput = () => {
    if (!voiceSupported) {
      setErrorMsg('Voice input is not supported in this browser. Please type your question below.');
      return;
    }
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;
    if (!SpeechRec) return;
    const rec = new SpeechRec() as {
      lang: string;
      interimResults: boolean;
      onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
      stop: () => void;
    };
    rec.lang = language === 'hindi' ? 'hi-IN' : 'en-IN';
    rec.interimResults = false;
    rec.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? '';
      if (transcript) {
        setQuestionInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onerror = () => {
      setListening(false);
      setErrorMsg('Voice recognition could not capture audio. Please type your question.');
    };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const toggleSpeak = (msgId: string, text: string) => {
    if (!ttsSupported) {
      setErrorMsg('Read-aloud is not supported in this browser.');
      return;
    }
    if (speakingId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'hindi' ? 'hi-IN' : 'en-IN';
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  const [language, setLanguage] = useState<Language>(profile?.preferredLanguage ?? 'english');
  const [format, setFormat] = useState<ExplanationFormat>('step_by_step');
  const [subjectName, setSubjectName] = useState<string>('');
  const [questionInput, setQuestionInput] = useState('');
  const [historySearch, setHistorySearch] = useState('');

  const [loadingList, setLoadingList] = useState(false);
  const [loadingThread, setLoadingThread] = useState(false);
  const [sending, setSending] = useState(false);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');
  const [failedRetryPayload, setFailedRetryPayload] = useState<{
    conversationId: string;
    question: string;
    idempotencyKey: string;
  } | null>(null);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [renameTarget, setRenameTarget] = useState<ConversationDto | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<ConversationDto | null>(null);

  const threadEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (profile?.preferredLanguage) {
      setLanguage(profile.preferredLanguage);
    }
  }, [profile?.preferredLanguage]);

  const loadConversationsAndUsage = useCallback(async () => {
    if (!user) return;
    setLoadingList(true);
    try {
      const [convRes, usageRes] = await Promise.all([
        apiRequest<{ conversations: ConversationDto[] }>('/doubts/conversations'),
        apiRequest<{ usage: UsageSummary }>('/doubts/usage'),
      ]);
      setConversations(convRes.conversations);
      setUsage(usageRes.usage);
      if (convRes.conversations.length > 0 && !activeConversationId) {
        setActiveConversationId(convRes.conversations[0].id);
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Unable to load conversations.');
    } finally {
      setLoadingList(false);
    }
  }, [user, activeConversationId]);

  useEffect(() => {
    if (user) {
      void loadConversationsAndUsage();
    }
  }, [user, loadConversationsAndUsage]);

  useEffect(() => {
    if (!user || !activeConversationId) {
      setMessages([]);
      return;
    }

    let cancelled = false;
    setLoadingThread(true);
    setErrorMsg('');

    apiRequest<{ conversation: ConversationDto; messages: MessageDto[] }>(
      `/doubts/conversations/${activeConversationId}`,
    )
      .then((data) => {
        if (cancelled) return;
        setMessages(data.messages);
        setLanguage(data.conversation.language);
        setFormat(data.conversation.explanationFormat);
        setSubjectName(data.conversation.subjectName ?? '');
      })
      .catch((err) => {
        if (cancelled) return;
        setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to load messages.');
      })
      .finally(() => {
        if (!cancelled) setLoadingThread(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user, activeConversationId]);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const filteredConversations = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((c) => c.title.toLowerCase().includes(q));
  }, [conversations, historySearch]);

  const handleStartNewConversation = async () => {
    setErrorMsg('');
    setFailedRetryPayload(null);
    try {
      const data = await apiRequest<{ conversation: ConversationDto }>('/doubts/conversations', {
        method: 'POST',
        body: JSON.stringify({
          language,
          explanationFormat: format,
          subjectName: subjectName || undefined,
        }),
      });
      setConversations((prev) => [data.conversation, ...prev]);
      setActiveConversationId(data.conversation.id);
      setMessages([]);
      setMobileHistoryOpen(false);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Could not create conversation.');
    }
  };

  const submitQuestion = async (
    text: string,
    existingConvId?: string,
    existingIdempotencyKey?: string,
  ) => {
    const trimmed = text.trim();
    if (trimmed.length < 2 || sending) return;

    setErrorMsg('');
    setFailedRetryPayload(null);
    setSending(true);

    let targetConvId = existingConvId ?? activeConversationId;
    const idempotencyKey =
      existingIdempotencyKey ??
      (typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `msg_${Date.now()}_${Math.random().toString(36).slice(2)}`);

    try {
      if (!targetConvId) {
        const created = await apiRequest<{ conversation: ConversationDto }>('/doubts/conversations', {
          method: 'POST',
          body: JSON.stringify({
            language,
            explanationFormat: format,
            subjectName: subjectName || undefined,
          }),
        });
        targetConvId = created.conversation.id;
        setConversations((prev) => [created.conversation, ...prev]);
        setActiveConversationId(targetConvId);
      }

      setQuestionInput('');

      const res = await apiRequest<{
        conversation: ConversationDto;
        userMessage: MessageDto;
        assistantMessage: MessageDto | null;
        usage?: UsageSummary;
        deduplicated?: boolean;
      }>(`/doubts/conversations/${targetConvId}/messages`, {
        method: 'POST',
        body: JSON.stringify({
          question: trimmed,
          language,
          explanationFormat: format,
          subjectName: subjectName || undefined,
          idempotencyKey,
        }),
      });

      setConversations((prev) =>
        prev.map((c) => (c.id === res.conversation.id ? res.conversation : c)),
      );
      setMessages((prev) => {
        const existingIds = new Set(prev.map((m) => m.id));
        const additions: MessageDto[] = [];
        if (!existingIds.has(res.userMessage.id)) additions.push(res.userMessage);
        if (res.assistantMessage && !existingIds.has(res.assistantMessage.id)) {
          additions.push(res.assistantMessage);
        }
        return [...prev, ...additions];
      });
      if (res.usage) {
        setUsage((prev) => ({ ...(prev ?? { tier: 'free' }), ...res.usage! }));
      }
    } catch (err) {
      const msg = err instanceof ApiClientError ? err.message : 'Failed to reach AI tutor.';
      setErrorMsg(msg);
      if (targetConvId) {
        setFailedRetryPayload({
          conversationId: targetConvId,
          question: trimmed,
          idempotencyKey,
        });
      }
      setQuestionInput(trimmed);
    } finally {
      setSending(false);
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitQuestion(questionInput);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleRenameSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!renameTarget || !renameValue.trim()) return;
    try {
      const res = await apiRequest<{ conversation: ConversationDto }>(
        `/doubts/conversations/${renameTarget.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ title: renameValue.trim() }),
        },
      );
      setConversations((prev) =>
        prev.map((c) => (c.id === res.conversation.id ? res.conversation : c)),
      );
      setRenameTarget(null);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Rename failed.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/doubts/conversations/${deleteTarget.id}`, { method: 'DELETE' });
      const remaining = conversations.filter((c) => c.id !== deleteTarget.id);
      setConversations(remaining);
      if (activeConversationId === deleteTarget.id) {
        setActiveConversationId(remaining[0]?.id ?? null);
        setMessages([]);
      }
      setDeleteTarget(null);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Delete failed.');
    }
  };

  if (authLoading) {
    return (
      <PageContainer>
        <LoadingState rows={4} />
      </PageContainer>
    );
  }

  if (!user) {
    return (
      <PageContainer maxWidth="prose">
        <EmptyState
          icon={<MessageCircleQuestion className="h-6 w-6" />}
          title="Sign in to use Doubt Box"
          description="Doubt Box personalizes AI explanations to your academic profile, saves your conversation history privately, and tracks daily usage safely."
          actionLabel="Sign in"
          onAction={() => navigate('/login')}
        />
      </PageContainer>
    );
  }

  const historySidebarContent = (
    <div className="flex h-full flex-col bg-white border border-[#C7C4D8]/80 rounded-[16px] overflow-hidden">
      <div className="p-3 border-b border-[#E4E1EE] space-y-2.5">
        <Button onClick={handleStartNewConversation} className="w-full" size="sm">
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Doubt
        </Button>
        <Input
          placeholder="Search doubts..."
          value={historySearch}
          onChange={(e) => setHistorySearch(e.target.value)}
          leadingIcon={<Search className="h-3.5 w-3.5" />}
          className="h-9 text-xs"
        />
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {loadingList ? (
          <p className="p-3 text-xs text-[#464555]">Loading history...</p>
        ) : filteredConversations.length === 0 ? (
          <p className="p-3 text-xs text-[#6E6C7E]">No conversations yet. Ask your first doubt!</p>
        ) : (
          filteredConversations.map((conv) => {
            const isActive = conv.id === activeConversationId;
            return (
              <div
                key={conv.id}
                className={`group flex items-center justify-between gap-1 rounded-[10px] px-2.5 py-2 text-xs transition-colors ${
                  isActive ? 'bg-[#EEF2FF] text-[#3525CD]' : 'text-[#1B1B24] hover:bg-[#F3F2FA]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveConversationId(conv.id);
                    setMobileHistoryOpen(false);
                  }}
                  className="min-w-0 flex-1 text-left cursor-pointer"
                >
                  <p className="font-medium truncate">{conv.title}</p>
                  <p className="text-[11px] text-[#464555] truncate capitalize">
                    {conv.subjectName ? `${conv.subjectName} • ` : ''}
                    {conv.language}
                  </p>
                </button>
                <div className="flex shrink-0 items-center gap-0.5 opacity-80 group-hover:opacity-100">
                  <button
                    type="button"
                    aria-label={`Rename ${conv.title}`}
                    onClick={() => {
                      setRenameTarget(conv);
                      setRenameValue(conv.title);
                    }}
                    className="p-1 rounded hover:bg-white text-[#464555] cursor-pointer"
                  >
                    <Edit2 className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${conv.title}`}
                    onClick={() => setDeleteTarget(conv)}
                    className="p-1 rounded hover:bg-white text-[#BA1A1A] cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {usage && (
        <div className="border-t border-[#E4E1EE] bg-[#F8F8FC] px-3 py-2.5 text-[11px] text-[#464555]">
          Daily AI explanations:{' '}
          <strong className="text-[#1B1B24] tabular-nums">
            {usage.usedToday} / {usage.dailyLimit}
          </strong>
        </div>
      )}
    </div>
  );

  return (
    <PageContainer className="h-[calc(100vh-4rem)] flex flex-col pb-20 md:pb-6">
      <div className="flex min-h-0 flex-1 gap-5">
        {/* Desktop History Pane */}
        <aside className="hidden lg:block w-[272px] shrink-0 h-full">
          {historySidebarContent}
        </aside>

        {/* Mobile History Drawer */}
        {mobileHistoryOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-[#1B1B24]/35"
              onClick={() => setMobileHistoryOpen(false)}
              aria-hidden="true"
            />
            <div className="relative z-50 h-full w-[290px] max-w-[85vw] p-2 bg-[#F8F8FC]">
              <div className="mb-2 flex justify-end">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setMobileHistoryOpen(false)}
                  aria-label="Close history"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="h-[calc(100%-3rem)]">{historySidebarContent}</div>
            </div>
          </div>
        )}

        {/* Main Chat Workspace */}
        <div className="flex min-w-0 flex-1 flex-col rounded-[16px] border border-[#C7C4D8]/80 bg-white overflow-hidden">
          {/* Context & Controls Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E1EE] bg-[#F8F8FC]/70 px-4 py-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setMobileHistoryOpen(true)}
                className="lg:hidden"
              >
                <History className="h-4 w-4" aria-hidden="true" />
                History
              </Button>
              <select
                aria-label="Subject context"
                value={subjectName}
                onChange={(e) => setSubjectName(e.target.value)}
                className="h-8 rounded-[8px] border border-[#C7C4D8] bg-white px-2.5 text-xs text-[#1B1B24]"
              >
                <option value="">General Subject</option>
                {(profile?.subjects ?? []).map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>

              <select
                aria-label="Explanation format"
                value={format}
                onChange={(e) => setFormat(e.target.value as ExplanationFormat)}
                className="h-8 rounded-[8px] border border-[#C7C4D8] bg-white px-2.5 text-xs text-[#1B1B24]"
              >
                {Object.entries(FORMAT_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1 rounded-[8px] bg-[#ECEAF5] p-0.5">
              {(['english', 'hindi', 'hinglish'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`rounded-[6px] px-2.5 py-1 text-xs font-medium capitalize transition-colors cursor-pointer ${
                    language === lang
                      ? 'bg-white text-[#3525CD] shadow-xs'
                      : 'text-[#464555] hover:text-[#1B1B24]'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          {/* Chat Thread */}
          <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
            <div className="mx-auto max-w-[760px] space-y-5">
              {loadingThread ? (
                <LoadingState rows={3} />
              ) : messages.length === 0 ? (
                <div className="py-6 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF2FF] text-[#3525CD]">
                    <Sparkles className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h1 className="mt-3 text-xl font-semibold text-[#1B1B24]">
                    Ask any academic doubt
                  </h1>
                  <p className="mt-1 text-sm text-[#464555]">
                    Choose English, Hindi, or Hinglish and your preferred explanation format above.
                  </p>

                  <div className="mt-6 grid grid-cols-1 gap-3 text-left sm:grid-cols-3">
                    {STARTER_PROMPTS.map((starter) => (
                      <button
                        key={starter.label}
                        type="button"
                        onClick={() => setQuestionInput(starter.question)}
                        className="rounded-[12px] border border-[#C7C4D8] bg-[#F8F8FC] p-3 text-left transition-colors hover:border-[#4F46E5] hover:bg-[#EEF2FF]/40 cursor-pointer"
                      >
                        <p className="text-xs font-semibold text-[#3525CD]">{starter.label}</p>
                        <p className="mt-1 text-xs text-[#464555] line-clamp-3">
                          {starter.question}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((msg) =>
                  msg.role === 'user' ? (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[85%] rounded-[16px] bg-[#EEF2FF] px-4 py-3 text-sm text-[#1E1B4B]">
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      </div>
                    </div>
                  ) : (
                    <Card key={msg.id} variant="elevated" padding="md" className="border-[#E3E0F4]">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E1EE] pb-2.5">
                        <div className="flex items-center gap-2">
                          <span className="flex h-6 w-6 items-center justify-center rounded-[6px] bg-[#F3E8FF] text-[#712AE2]">
                            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                          <span className="text-xs font-semibold text-[#1B1B24]">Lumen AI</span>
                          <Badge tone="ai">General AI Explanation</Badge>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              navigate('/smart-notes', {
                                state: {
                                  prefillNote: {
                                    title:
                                      conversations.find((c) => c.id === activeConversationId)
                                        ?.title ?? 'Saved Doubt Box Explanation',
                                    content: msg.content,
                                    subjectName: subjectName || undefined,
                                    sourceReferenceId: msg.id,
                                  },
                                },
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-[8px] px-2 py-1 text-xs font-medium text-[#3525CD] hover:bg-[#EEF2FF] cursor-pointer"
                          >
                            <NotebookPen className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Save to Notes</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              navigate('/flashcards', {
                                state: {
                                  generateFromText: {
                                    sourceText: msg.content,
                                    subjectName: subjectName || undefined,
                                  },
                                },
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-[8px] px-2 py-1 text-xs font-medium text-[#712AE2] hover:bg-[#F3E8FF] cursor-pointer"
                          >
                            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Flashcards</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleSpeak(msg.id, msg.content)}
                            className="inline-flex items-center gap-1 rounded-[8px] px-2 py-1 text-xs text-[#464555] hover:bg-[#F3F2FA] cursor-pointer"
                            title={ttsSupported ? 'Read answer aloud' : 'Text-to-speech unavailable in this browser'}
                          >
                            {speakingId === msg.id ? (
                              <>
                                <VolumeX className="h-3.5 w-3.5 text-[#3525CD]" aria-hidden="true" />
                                <span>Stop</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Listen</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleCopy(msg.id, msg.content)}
                            className="inline-flex items-center gap-1 rounded-[8px] px-2 py-1 text-xs text-[#464555] hover:bg-[#F3F2FA] cursor-pointer"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-[#15803D]" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="mt-3 space-y-3 text-sm leading-relaxed text-[#1B1B24]">
                        {msg.structuredBlocks?.directAnswer && (
                          <div className="rounded-[10px] bg-[#F3F2FA] p-3">
                            <p className="text-xs font-semibold uppercase tracking-wide text-[#3525CD]">
                              Direct Answer
                            </p>
                            <p className="mt-1">{msg.structuredBlocks.directAnswer}</p>
                          </div>
                        )}

                        <div className="whitespace-pre-wrap">{msg.content}</div>

                        {msg.structuredBlocks?.steps && msg.structuredBlocks.steps.length > 0 && (
                          <div className="rounded-[10px] border border-[#E4E1EE] p-3">
                            <p className="text-xs font-semibold uppercase tracking-wide text-[#464555]">
                              Step-by-Step Breakdown
                            </p>
                            <ol className="mt-1.5 list-decimal pl-4 space-y-1">
                              {msg.structuredBlocks.steps.map((step, idx) => (
                                <li key={idx}>{step}</li>
                              ))}
                            </ol>
                          </div>
                        )}

                        {msg.structuredBlocks?.keyPoints &&
                          msg.structuredBlocks.keyPoints.length > 0 && (
                            <div className="rounded-[10px] bg-[#F8F8FC] p-3">
                              <p className="text-xs font-semibold uppercase tracking-wide text-[#464555]">
                                Key Points to Remember
                              </p>
                              <ul className="mt-1.5 list-disc pl-4 space-y-1">
                                {msg.structuredBlocks.keyPoints.map((pt, idx) => (
                                  <li key={idx}>{pt}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                        {msg.suggestedFollowUps.length > 0 && (
                          <div className="pt-2">
                            <p className="mb-1.5 text-xs font-medium text-[#464555]">
                              Suggested follow-up questions:
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {msg.suggestedFollowUps.map((fq) => (
                                <button
                                  key={fq}
                                  type="button"
                                  disabled={sending}
                                  onClick={() => void submitQuestion(fq)}
                                  className="rounded-full border border-[#C7C4D8] bg-[#F8F8FC] px-3 py-1 text-xs text-[#3525CD] hover:bg-[#EEF2FF] cursor-pointer"
                                >
                                  {fq}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </Card>
                  ),
                )
              )}

              {sending && (
                <Card variant="recessed" padding="md" aria-busy="true">
                  <div className="flex items-center gap-2.5 text-sm text-[#3525CD]">
                    <Sparkles className="h-4 w-4 animate-pulse" aria-hidden="true" />
                    <span>Lumen AI is preparing your explanation...</span>
                  </div>
                </Card>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="flex flex-col gap-2 rounded-[12px] border border-[#BA1A1A]/30 bg-[#FFDAD6]/30 p-3.5 text-sm text-[#93000A] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-2">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{errorMsg}</span>
                  </div>
                  {failedRetryPayload && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        void submitQuestion(
                          failedRetryPayload.question,
                          failedRetryPayload.conversationId,
                          failedRetryPayload.idempotencyKey,
                        )
                      }
                    >
                      <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                      Retry
                    </Button>
                  )}
                </div>
              )}

              <div ref={threadEndRef} />
            </div>
          </div>

          {/* Sticky Bottom Composer */}
          <form
            onSubmit={handleFormSubmit}
            className="border-t border-[#E4E1EE] bg-white px-4 py-3 sm:px-6"
          >
            <div className="mx-auto flex max-w-[760px] items-end gap-2.5">
              <textarea
                rows={2}
                maxLength={2000}
                value={questionInput}
                onChange={(e) => setQuestionInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void submitQuestion(questionInput);
                  }
                }}
                placeholder="Ask a question in English, Hindi, or Hinglish... (Enter to send, Shift+Enter for new line)"
                className="flex-1 resize-none rounded-[12px] border border-[#C7C4D8] bg-[#F8F8FC] px-3.5 py-2.5 text-sm text-[#1B1B24] placeholder:text-[#6E6C7E] focus:border-[#3525CD] focus:bg-white"
              />
              <Button
                type="button"
                variant={listening ? 'primary' : 'secondary'}
                onClick={toggleVoiceInput}
                aria-label={listening ? 'Stop voice input' : 'Ask using voice'}
                title={
                  voiceSupported
                    ? listening
                      ? 'Stop listening'
                      : 'Ask using voice (English/Hindi/Hinglish)'
                    : 'Voice input unavailable in this browser — type your question'
                }
                className="h-11 px-3 shrink-0"
              >
                {listening ? (
                  <MicOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Mic className="h-4 w-4" aria-hidden="true" />
                )}
              </Button>
              <Button
                type="submit"
                disabled={sending || questionInput.trim().length < 2}
                aria-label="Send question"
                className="h-11 px-4 shrink-0"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Ask</span>
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* Rename Conversation Dialog */}
      <Dialog
        open={Boolean(renameTarget)}
        onClose={() => setRenameTarget(null)}
        title="Rename conversation"
        footer={
          <>
            <Button variant="secondary" onClick={() => setRenameTarget(null)}>
              Cancel
            </Button>
            <Button onClick={handleRenameSubmit}>Save title</Button>
          </>
        }
      >
        <form onSubmit={handleRenameSubmit}>
          <Input
            label="Conversation title"
            required
            maxLength={180}
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
          />
        </form>
      </Dialog>

      {/* Delete Conversation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete conversation?"
        description="This permanently removes the conversation and its messages."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteConfirm}>
              Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-[#464555]">
          Are you sure you want to delete <strong>{deleteTarget?.title}</strong>?
        </p>
      </Dialog>
    </PageContainer>
  );
}
