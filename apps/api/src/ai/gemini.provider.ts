import { GoogleGenAI, Type } from '@google/genai';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import {
  buildFlashcardGenerationPrompt,
  buildLumenSystemPrompt,
  buildNoteGenerationPrompt,
  buildQuizGenerationPrompt,
  buildStudyPlanPrompt,
} from './prompts.js';
import type {
  AIProvider,
  DoubtExplanationRequest,
  DoubtExplanationResult,
  FlashcardGenerationRequest,
  FlashcardGenerationResult,
  GeneratedMCQ,
  NoteGenerationRequest,
  NoteGenerationResult,
  QuizGenerationRequest,
  QuizGenerationResult,
  StructuredExplanationBlocks,
  StudyPlanDraftTask,
  StudyPlanGenerationRequest,
  StudyPlanGenerationResult,
  GameGenerationRequest,
  GameGenerationResult,
  StoryGenerationRequest,
  StoryGenerationResult,
  PhotoEssayGenerationRequest,
  PhotoEssayGenerationResult,
  MindMapGenerationRequest,
  MindMapGenerationResult,
  RootTreeGenerationRequest,
  RootTreeGenerationResult,
  AnswerCheckRequest,
  AnswerCheckResult,
  CompareGlossaryRequest,
  CompareGlossaryResult,
} from './types.js';

const DOUBT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    content: { type: Type.STRING },
    structuredBlocks: {
      type: Type.OBJECT,
      properties: {
        directAnswer: { type: Type.STRING },
        conceptExplanation: { type: Type.STRING },
        steps: { type: Type.ARRAY, items: { type: Type.STRING } },
        example: { type: Type.STRING },
        keyPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
        suggestedFollowUp: { type: Type.STRING },
      },
    },
    suggestedFollowUps: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: ['content'],
};

const NOTE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    content: { type: Type.STRING },
    tags: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: ['title', 'content'],
};

const FLASHCARD_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    setTitle: { type: Type.STRING },
    cards: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          front: { type: Type.STRING },
          back: { type: Type.STRING },
        },
        required: ['front', 'back'],
      },
    },
  },
  required: ['setTitle', 'cards'],
};

const QUIZ_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          prompt: { type: Type.STRING },
          options: { type: Type.ARRAY, items: { type: Type.STRING } },
          correctAnswer: { type: Type.STRING },
          explanation: { type: Type.STRING },
        },
        required: ['prompt', 'options', 'correctAnswer', 'explanation'],
      },
    },
  },
  required: ['title', 'questions'],
};

const STUDY_PLAN_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    planTitle: { type: Type.STRING },
    rationale: { type: Type.STRING },
    tasks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          subjectName: { type: Type.STRING },
          topicName: { type: Type.STRING },
          scheduledDate: { type: Type.STRING },
          startTime: { type: Type.STRING },
          endTime: { type: Type.STRING },
          durationMin: { type: Type.NUMBER },
          priority: { type: Type.STRING },
          includesBreakNote: { type: Type.STRING },
        },
        required: ['title', 'scheduledDate', 'durationMin', 'priority'],
      },
    },
  },
  required: ['planTitle', 'tasks'],
};

function parseStructuredResponse(rawText: string): {
  content: string;
  structuredBlocks?: StructuredExplanationBlocks;
  suggestedFollowUps: string[];
} {
  try {
    const parsed = JSON.parse(rawText) as {
      content?: string;
      structuredBlocks?: StructuredExplanationBlocks;
      suggestedFollowUps?: string[];
    };
    if (parsed && typeof parsed.content === 'string' && parsed.content.trim().length > 0) {
      return {
        content: parsed.content.trim(),
        structuredBlocks: parsed.structuredBlocks,
        suggestedFollowUps: Array.isArray(parsed.suggestedFollowUps)
          ? parsed.suggestedFollowUps.filter((s) => typeof s === 'string').slice(0, 3)
          : [],
      };
    }
  } catch {
    // Fallback to plain text if provider returned non-JSON prose
  }
  return {
    content: rawText.trim(),
    suggestedFollowUps: [],
  };
}

export function validateGeneratedMCQs(questions: unknown[]): GeneratedMCQ[] {
  const valid: GeneratedMCQ[] = [];
  for (const item of questions) {
    if (!item || typeof item !== 'object') continue;
    const q = item as Partial<GeneratedMCQ>;
    const prompt = typeof q.prompt === 'string' ? q.prompt.trim() : '';
    const explanation = typeof q.explanation === 'string' ? q.explanation.trim() : '';
    const correctAnswer = typeof q.correctAnswer === 'string' ? q.correctAnswer.trim() : '';
    const rawOptions = Array.isArray(q.options)
      ? q.options.map((o) => (typeof o === 'string' ? o.trim() : '')).filter(Boolean)
      : [];
    const distinctOptions = Array.from(new Set(rawOptions));

    if (
      prompt.length >= 5 &&
      explanation.length >= 3 &&
      distinctOptions.length >= 2 &&
      distinctOptions.includes(correctAnswer)
    ) {
      valid.push({
        prompt,
        options: distinctOptions,
        correctAnswer,
        explanation,
      });
    }
  }

  if (valid.length === 0) {
    throw new ApiError(
      502,
      'AI_MALFORMED_QUIZ',
      'Generated quiz questions failed validation. Please try generating again.',
    );
  }
  return valid;
}

function classifyProviderError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  const message = error instanceof Error ? error.message.toLowerCase() : '';
  const status = (error as { status?: number })?.status;

  if (message.includes('timeout') || message.includes('aborted')) {
    return new ApiError(
      504,
      'AI_TIMEOUT',
      'The AI tutor took too long to respond. Please retry your request.',
    );
  }

  if (status === 429 || message.includes('rate limit') || message.includes('quota')) {
    return new ApiError(
      429,
      'AI_RATE_LIMITED',
      'AI capacity is temporarily busy. Please wait a moment and try again.',
    );
  }

  return new ApiError(
    502,
    'AI_PROVIDER_ERROR',
    'Unable to generate AI content right now. Please try again.',
  );
}

export class GeminiProvider implements AIProvider {
  public readonly providerName = 'gemini';
  public readonly modelName: string;
  private client: GoogleGenAI | null = null;

  constructor(modelName = env.GEMINI_MODEL) {
    this.modelName = modelName;
  }

  public isConfigured(): boolean {
    return Boolean(env.GEMINI_API_KEY && env.GEMINI_API_KEY.trim().length > 0);
  }

  private getClient(): GoogleGenAI {
    if (!this.isConfigured()) {
      throw new ApiError(
        503,
        'AI_NOT_CONFIGURED',
        'Lumen AI is not configured on the server yet (GEMINI_API_KEY missing).',
      );
    }
    if (!this.client) {
      this.client = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
    }
    return this.client;
  }

  private async runJsonPrompt<T>(
    systemInstruction: string,
    contents: unknown,
    responseSchema: Record<string, unknown>,
  ): Promise<{ parsed: T; usage?: { inputTokens?: number; outputTokens?: number }; rawText: string }> {
    const client = this.getClient();
    const maxAttempts = 2;
    let lastError: unknown;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const controller = new AbortController();
      const timeoutHandle = setTimeout(() => controller.abort(), env.GEMINI_TIMEOUT_MS);

      try {
        const response = await Promise.race([
          client.models.generateContent({
            model: this.modelName,
            contents: contents as Parameters<GoogleGenAI['models']['generateContent']>[0]['contents'],
            config: {
              systemInstruction,
              temperature: env.GEMINI_TEMPERATURE,
              maxOutputTokens: env.GEMINI_MAX_OUTPUT_TOKENS,
              responseMimeType: 'application/json',
              responseSchema,
            },
          }),
          new Promise<never>((_, reject) => {
            controller.signal.addEventListener('abort', () => {
              reject(new ApiError(504, 'AI_TIMEOUT', 'Gemini request timed out'));
            });
          }),
        ]);

        clearTimeout(timeoutHandle);

        const rawText = response.text ?? '';
        if (!rawText.trim()) {
          throw new ApiError(502, 'AI_EMPTY_RESPONSE', 'AI returned an empty response.');
        }

        const inputTokens = response.usageMetadata?.promptTokenCount;
        const outputTokens = response.usageMetadata?.candidatesTokenCount;
        const usage =
          inputTokens !== undefined || outputTokens !== undefined
            ? { inputTokens, outputTokens }
            : undefined;

        let parsed: T;
        try {
          parsed = JSON.parse(rawText) as T;
        } catch {
          parsed = { content: rawText } as unknown as T;
        }

        return { parsed, usage, rawText };
      } catch (err) {
        clearTimeout(timeoutHandle);
        lastError = err;
        const classified = classifyProviderError(err);
        if (
          classified.statusCode === 504 ||
          classified.statusCode === 429 ||
          classified.statusCode === 503 ||
          attempt === maxAttempts
        ) {
          throw classified;
        }
      }
    }

    throw classifyProviderError(lastError);
  }

  public async generateDoubtExplanation(
    input: DoubtExplanationRequest,
  ): Promise<DoubtExplanationResult> {
    const systemInstruction = buildLumenSystemPrompt(input);
    const contents = [
      ...input.history.slice(-10).map((turn) => ({
        role: turn.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: turn.content }],
      })),
      { role: 'user', parts: [{ text: input.question }] },
    ];

    const { rawText, usage } = await this.runJsonPrompt<Record<string, unknown>>(
      systemInstruction,
      contents,
      DOUBT_SCHEMA,
    );
    const parsed = parseStructuredResponse(rawText);

    return {
      content: parsed.content,
      structuredBlocks: parsed.structuredBlocks,
      suggestedFollowUps: parsed.suggestedFollowUps,
      provenanceTag: 'general_ai',
      usage,
    };
  }

  public async generateStudyNote(input: NoteGenerationRequest): Promise<NoteGenerationResult> {
    const systemInstruction = buildNoteGenerationPrompt(
      input.format,
      input.language,
      input.subjectName,
      input.topicName,
      input.studentContext.educationLevel,
    );

    const { parsed, usage } = await this.runJsonPrompt<{
      title?: string;
      content?: string;
      tags?: string[];
    }>(systemInstruction, input.sourceText, NOTE_SCHEMA);

    if (!parsed.content || parsed.content.trim().length === 0) {
      throw new ApiError(502, 'AI_MALFORMED_NOTE', 'Generated note content was empty.');
    }

    return {
      title: (parsed.title?.trim() || 'Study Note').slice(0, 200),
      content: parsed.content.trim(),
      tags: Array.isArray(parsed.tags)
        ? parsed.tags.filter((t) => typeof t === 'string' && t.trim().length > 0).slice(0, 8)
        : [],
      usage,
    };
  }

  public async generateFlashcards(
    input: FlashcardGenerationRequest,
  ): Promise<FlashcardGenerationResult> {
    const systemInstruction = buildFlashcardGenerationPrompt(
      input.count,
      input.language,
      input.subjectName,
      input.topicName,
      input.studentContext.educationLevel,
    );

    const { parsed, usage } = await this.runJsonPrompt<{
      setTitle?: string;
      cards?: Array<{ front?: string; back?: string }>;
    }>(systemInstruction, input.sourceText, FLASHCARD_SCHEMA);

    const validCards = Array.isArray(parsed.cards)
      ? parsed.cards
          .map((c) => ({
            front: typeof c.front === 'string' ? c.front.trim() : '',
            back: typeof c.back === 'string' ? c.back.trim() : '',
          }))
          .filter((c) => c.front.length > 0 && c.back.length > 0)
      : [];

    if (validCards.length === 0) {
      throw new ApiError(
        502,
        'AI_MALFORMED_FLASHCARDS',
        'Generated flashcards were empty or invalid. Please try again.',
      );
    }

    return {
      setTitle: (parsed.setTitle?.trim() || input.topicName || 'Study Deck').slice(0, 180),
      cards: validCards,
      usage,
    };
  }

  public async generateQuizMCQs(input: QuizGenerationRequest): Promise<QuizGenerationResult> {
    const systemInstruction = buildQuizGenerationPrompt(
      input.questionCount,
      input.difficulty,
      input.language,
      input.subjectName,
      input.topicName,
      input.studentContext.educationLevel,
    );

    const { parsed, usage } = await this.runJsonPrompt<{
      title?: string;
      questions?: unknown[];
    }>(systemInstruction, input.topicOrSource, QUIZ_SCHEMA);

    const validQuestions = validateGeneratedMCQs(Array.isArray(parsed.questions) ? parsed.questions : []);

    return {
      title: (parsed.title?.trim() || input.topicName || 'Practice Quiz').slice(0, 200),
      questions: validQuestions,
      usage,
    };
  }

  public async generateStudyPlan(
    input: StudyPlanGenerationRequest,
  ): Promise<StudyPlanGenerationResult> {
    const systemInstruction = buildStudyPlanPrompt(
      input.dailyAvailableMinutes,
      input.preferredStudyDays,
      input.startDateIso,
      input.examDates,
      input.studentContext.educationLevel,
      input.studentContext.boardOrCurriculum,
    );

    const userPrompt = [
      `Subjects: ${input.subjects.join(', ') || 'General'}`,
      input.topicsToComplete.length > 0
        ? `Topics to cover: ${input.topicsToComplete.join(', ')}`
        : '',
      input.learningGoals ? `Goals: ${input.learningGoals}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const { parsed, usage } = await this.runJsonPrompt<{
      planTitle?: string;
      rationale?: string;
      tasks?: Array<Partial<StudyPlanDraftTask>>;
    }>(systemInstruction, userPrompt, STUDY_PLAN_SCHEMA);

    const datePattern = /^\d{4}-\d{2}-\d{2}$/;
    const validTasks: StudyPlanDraftTask[] = [];
    const dailyTotals = new Map<string, number>();

    for (const raw of Array.isArray(parsed.tasks) ? parsed.tasks : []) {
      const title = typeof raw.title === 'string' ? raw.title.trim() : '';
      const scheduledDate =
        typeof raw.scheduledDate === 'string' ? raw.scheduledDate.trim() : '';
      const durationMin =
        typeof raw.durationMin === 'number'
          ? Math.min(180, Math.max(15, Math.round(raw.durationMin)))
          : 45;
      const priority =
        raw.priority === 'high' || raw.priority === 'medium' || raw.priority === 'normal'
          ? raw.priority
          : 'normal';

      if (!title || !datePattern.test(scheduledDate)) continue;

      const currentDayTotal = dailyTotals.get(scheduledDate) ?? 0;
      if (currentDayTotal + durationMin > input.dailyAvailableMinutes) continue;
      dailyTotals.set(scheduledDate, currentDayTotal + durationMin);

      validTasks.push({
        title: title.slice(0, 200),
        subjectName: typeof raw.subjectName === 'string' ? raw.subjectName.trim() : undefined,
        topicName: typeof raw.topicName === 'string' ? raw.topicName.trim() : undefined,
        scheduledDate,
        startTime: typeof raw.startTime === 'string' ? raw.startTime.trim() : undefined,
        endTime: typeof raw.endTime === 'string' ? raw.endTime.trim() : undefined,
        durationMin,
        priority,
        includesBreakNote:
          typeof raw.includesBreakNote === 'string' ? raw.includesBreakNote.trim() : undefined,
      });
    }

    if (validTasks.length === 0) {
      throw new ApiError(
        502,
        'AI_MALFORMED_PLAN',
        'Generated study plan did not produce valid tasks. Please try again.',
      );
    }

    return {
      planTitle: (parsed.planTitle?.trim() || 'Weekly Study Plan').slice(0, 180),
      rationale:
        parsed.rationale?.trim() ||
        'AI-suggested draft schedule balanced within your daily available study hours.',
      tasks: validTasks,
      usage,
    };
  }

  public async generateGame(input: GameGenerationRequest): Promise<GameGenerationResult> {
    const sys = `You are Lumen AI. Generate a ${input.difficulty} ${input.gameType} educational game in ${input.language} for "${input.topicName}" (${input.academicLevel || 'student'}). Never output HTML/JS. Return JSON: { "title": "...", "learningObjective": "...", "items": [{ "id": "1", "prompt": "...", "options": ["..."], "matchRight": "...", "correctAnswer": "...", "explanation": "..." }] }`;
    const { parsed, usage } = await this.runJsonPrompt<GameGenerationResult>(sys, input.topicName, {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        learningObjective: { type: Type.STRING },
        items: { type: Type.ARRAY, items: { type: Type.OBJECT } },
      },
      required: ['title', 'learningObjective', 'items'],
    });
    const items = Array.isArray(parsed.items)
      ? parsed.items.filter((i) => i && i.prompt && i.correctAnswer && i.explanation)
      : [];
    if (items.length === 0) throw new ApiError(502, 'AI_MALFORMED_GAME', 'Invalid game items.');
    return { title: parsed.title || input.topicName, learningObjective: parsed.learningObjective || 'Practice key concepts', items, usage };
  }

  public async generateStory(input: StoryGenerationRequest): Promise<StoryGenerationResult> {
    const sys = `You are Lumen AI. Write a ${input.length} educational story in ${input.language} explaining "${input.topicName}" (${input.academicLevel || 'student'}). Label fictional analogies clearly and include a factual recap. Return JSON: { "title": "...", "sections": [{ "heading": "...", "narrative": "...", "conceptHighlight": "..." }], "keyLearningPoints": ["..."], "factualRecap": "..." }`;
    const { parsed, usage } = await this.runJsonPrompt<StoryGenerationResult>(sys, input.topicName, {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        sections: { type: Type.ARRAY, items: { type: Type.OBJECT } },
        keyLearningPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
        factualRecap: { type: Type.STRING },
      },
      required: ['title', 'sections', 'factualRecap'],
    });
    if (!Array.isArray(parsed.sections) || parsed.sections.length === 0) {
      throw new ApiError(502, 'AI_MALFORMED_STORY', 'Invalid story structure.');
    }
    return {
      title: parsed.title || input.topicName,
      sections: parsed.sections,
      keyLearningPoints: Array.isArray(parsed.keyLearningPoints) ? parsed.keyLearningPoints : [],
      factualRecap: parsed.factualRecap,
      usage,
    };
  }

  public async generatePhotoEssay(input: PhotoEssayGenerationRequest): Promise<PhotoEssayGenerationResult> {
    const sys = `You are Lumen AI. Create a structured visual photo essay in ${input.language} for "${input.topicName}". Do NOT invent image URLs; provide rich visualDescription text. Return JSON: { "title": "...", "sections": [{ "id": "1", "heading": "...", "caption": "...", "visualDescription": "...", "explanation": "..." }] }`;
    const { parsed, usage } = await this.runJsonPrompt<PhotoEssayGenerationResult>(sys, input.topicName, {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        sections: { type: Type.ARRAY, items: { type: Type.OBJECT } },
      },
      required: ['title', 'sections'],
    });
    if (!Array.isArray(parsed.sections) || parsed.sections.length === 0) {
      throw new ApiError(502, 'AI_MALFORMED_ESSAY', 'Invalid photo essay structure.');
    }
    return {
      title: parsed.title || input.topicName,
      sections: parsed.sections.map((s, idx) => ({ ...s, id: s.id || String(idx + 1) })),
      usage,
    };
  }

  public async generateMindMap(input: MindMapGenerationRequest): Promise<MindMapGenerationResult> {
    const sys = `You are Lumen AI. Create a hierarchical mind map in ${input.language} for "${input.topicOrSource}". Root node has parentId: null. Return JSON: { "title": "...", "nodes": [{ "id": "n1", "label": "...", "parentId": null, "note": "..." }], "edges": [{ "id": "e1", "source": "n1", "target": "n2" }] }`;
    const { parsed, usage } = await this.runJsonPrompt<MindMapGenerationResult>(sys, input.topicOrSource, {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        nodes: { type: Type.ARRAY, items: { type: Type.OBJECT } },
        edges: { type: Type.ARRAY, items: { type: Type.OBJECT } },
      },
      required: ['title', 'nodes'],
    });
    if (!Array.isArray(parsed.nodes) || parsed.nodes.length === 0) {
      throw new ApiError(502, 'AI_MALFORMED_MINDMAP', 'Invalid mind map nodes.');
    }
    return {
      title: parsed.title || 'Mind Map',
      nodes: parsed.nodes,
      edges: Array.isArray(parsed.edges) ? parsed.edges : [],
      usage,
    };
  }

  public async generateRootTree(input: RootTreeGenerationRequest): Promise<RootTreeGenerationResult> {
    const sys = `You are Lumen AI. Create a prerequisite Root Tree in ${input.language} for "${input.mainConcept}" showing foundational -> prerequisite -> core -> advanced concepts and why each matters. Return JSON: { "title": "...", "nodes": [{ "id": "r1", "label": "...", "parentId": null, "level": "foundational", "whyItMatters": "..." }] }`;
    const { parsed, usage } = await this.runJsonPrompt<RootTreeGenerationResult>(sys, input.mainConcept, {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        nodes: { type: Type.ARRAY, items: { type: Type.OBJECT } },
      },
      required: ['title', 'nodes'],
    });
    if (!Array.isArray(parsed.nodes) || parsed.nodes.length === 0) {
      throw new ApiError(502, 'AI_MALFORMED_ROOTTREE', 'Invalid root tree nodes.');
    }
    return {
      title: parsed.title || input.mainConcept,
      nodes: parsed.nodes,
      usage,
    };
  }

  public async evaluateAnswer(input: AnswerCheckRequest): Promise<AnswerCheckResult> {
    const sys = `You are Lumen AI, an academic formative answer evaluator. Evaluate the student's answer in ${input.language} for ${input.subjectName || 'general'} (${input.topicName || 'topic'}). Never claim to be an official examiner. ${input.maxMarks ? `Provide estimatedScore out of ${input.maxMarks}.` : 'Omit estimatedScore.'} Return JSON: { "estimatedScore": "...", "strengths": ["..."], "mistakes": ["..."], "improvements": ["..."], "modelAnswer": "...", "markingBreakdown": ["..."] }`;
    const { parsed, usage } = await this.runJsonPrompt<AnswerCheckResult>(
      sys,
      `Question: ${input.question}\n\nStudent Answer: ${input.studentAnswer}`,
      {
        type: Type.OBJECT,
        properties: {
          estimatedScore: { type: Type.STRING },
          strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          mistakes: { type: Type.ARRAY, items: { type: Type.STRING } },
          improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
          modelAnswer: { type: Type.STRING },
          markingBreakdown: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['strengths', 'mistakes', 'improvements', 'modelAnswer'],
      },
    );
    return {
      estimatedScore: input.maxMarks ? parsed.estimatedScore : undefined,
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
      improvements: Array.isArray(parsed.improvements) ? parsed.improvements : [],
      modelAnswer: parsed.modelAnswer || '',
      markingBreakdown: Array.isArray(parsed.markingBreakdown) ? parsed.markingBreakdown : [],
      disclaimer: 'Formative AI feedback only — not an official examiner or board evaluation.',
      usage,
    };
  }

  public async compareAndGlossary(input: CompareGlossaryRequest): Promise<CompareGlossaryResult> {
    const sys =
      input.mode === 'compare'
        ? `You are Lumen AI. Compare "${input.conceptA}" and "${input.conceptB}" in ${input.language} (${input.subjectName || 'general'}). Return JSON: { "title": "...", "similarities": ["..."], "differences": [{ "criterion": "...", "conceptA": "...", "conceptB": "..." }] }`
        : `You are Lumen AI. Create a concise subject glossary in ${input.language} for "${input.conceptA}" (${input.subjectName || 'general'}). Return JSON: { "title": "...", "glossaryTerms": [{ "term": "...", "definition": "...", "example": "..." }] }`;

    const { parsed, usage } = await this.runJsonPrompt<CompareGlossaryResult>(sys, input.conceptA, {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        similarities: { type: Type.ARRAY, items: { type: Type.STRING } },
        differences: { type: Type.ARRAY, items: { type: Type.OBJECT } },
        glossaryTerms: { type: Type.ARRAY, items: { type: Type.OBJECT } },
      },
      required: ['title'],
    });
    return { ...parsed, title: parsed.title || input.conceptA, usage };
  }
}
