import type { ExplanationFormat } from '../models/Conversation.model.js';

export interface StudentAIContext {
  educationLevel?: string;
  boardOrCurriculum?: string;
  boardLabel?: string;
  gradeOrCourse?: string;
  semester?: string;
  subjects?: string[];
  preferredLanguage?: 'english' | 'hindi' | 'hinglish';
  explanationMode?: 'guided_hint' | 'full_explanation';
}

export interface ConversationTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface DoubtExplanationRequest {
  question: string;
  history: ConversationTurn[];
  studentContext: StudentAIContext;
  language: 'english' | 'hindi' | 'hinglish';
  explanationFormat: ExplanationFormat;
  subjectName?: string;
  topicName?: string;
}

export interface StructuredExplanationBlocks {
  directAnswer?: string;
  conceptExplanation?: string;
  steps?: string[];
  example?: string;
  keyPoints?: string[];
  suggestedFollowUp?: string;
}

export interface DoubtExplanationResult {
  content: string;
  structuredBlocks?: StructuredExplanationBlocks;
  suggestedFollowUps: string[];
  provenanceTag: 'general_ai';
  usage?: {
    inputTokens?: number;
    outputTokens?: number;
  };
}

export type NoteGenerationFormat =
  | 'short_notes'
  | 'detailed_notes'
  | 'exam_revision'
  | 'important_points'
  | 'definitions_terms'
  | 'formula_summary';

export interface NoteGenerationRequest {
  sourceText: string;
  format: NoteGenerationFormat;
  language: 'english' | 'hindi' | 'hinglish';
  subjectName?: string;
  topicName?: string;
  studentContext: StudentAIContext;
}

export interface NoteGenerationResult {
  title: string;
  content: string;
  tags: string[];
  usage?: { inputTokens?: number; outputTokens?: number };
}

export interface FlashcardGenerationRequest {
  sourceText: string;
  count: number;
  language: 'english' | 'hindi' | 'hinglish';
  subjectName?: string;
  topicName?: string;
  studentContext: StudentAIContext;
}

export interface FlashcardGenerationResult {
  setTitle: string;
  cards: Array<{ front: string; back: string }>;
  usage?: { inputTokens?: number; outputTokens?: number };
}

export interface QuizGenerationRequest {
  topicOrSource: string;
  questionCount: number;
  difficulty: 'easy' | 'medium' | 'hard';
  language: 'english' | 'hindi' | 'hinglish';
  subjectName?: string;
  topicName?: string;
  studentContext: StudentAIContext;
}

export interface GeneratedMCQ {
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface QuizGenerationResult {
  title: string;
  questions: GeneratedMCQ[];
  usage?: { inputTokens?: number; outputTokens?: number };
}

export interface AIProvider {
  readonly providerName: string;
  readonly modelName: string;
  isConfigured(): boolean;
  generateDoubtExplanation(input: DoubtExplanationRequest): Promise<DoubtExplanationResult>;
  generateStudyNote(input: NoteGenerationRequest): Promise<NoteGenerationResult>;
  generateFlashcards(input: FlashcardGenerationRequest): Promise<FlashcardGenerationResult>;
  generateQuizMCQs(input: QuizGenerationRequest): Promise<QuizGenerationResult>;
  generateStudyPlan(input: StudyPlanGenerationRequest): Promise<StudyPlanGenerationResult>;
  generateGame(input: GameGenerationRequest): Promise<GameGenerationResult>;
  generateStory(input: StoryGenerationRequest): Promise<StoryGenerationResult>;
  generatePhotoEssay(input: PhotoEssayGenerationRequest): Promise<PhotoEssayGenerationResult>;
  generateMindMap(input: MindMapGenerationRequest): Promise<MindMapGenerationResult>;
  generateRootTree(input: RootTreeGenerationRequest): Promise<RootTreeGenerationResult>;
  evaluateAnswer(input: AnswerCheckRequest): Promise<AnswerCheckResult>;
  compareAndGlossary(input: CompareGlossaryRequest): Promise<CompareGlossaryResult>;
}

export interface StudyPlanGenerationRequest {
  subjects: string[];
  topicsToComplete: string[];
  dailyAvailableMinutes: number;
  preferredStudyDays: string[];
  examDates: Array<{ label: string; date: string }>;
  learningGoals?: string;
  startDateIso: string;
  studentContext: StudentAIContext;
}

export interface StudyPlanDraftTask {
  title: string;
  subjectName?: string;
  topicName?: string;
  scheduledDate: string;
  startTime?: string;
  endTime?: string;
  durationMin: number;
  priority: 'high' | 'medium' | 'normal';
  includesBreakNote?: string;
}

export interface StudyPlanGenerationResult {
  planTitle: string;
  rationale: string;
  tasks: StudyPlanDraftTask[];
  usage?: { inputTokens?: number; outputTokens?: number };
}

export interface GameGenerationRequest {
  topicName: string;
  subjectName?: string;
  academicLevel?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  gameType: 'quiz_challenge' | 'concept_match' | 'fill_blank' | 'true_false';
  language: 'english' | 'hindi' | 'hinglish';
}

export interface GameGenerationResult {
  title: string;
  learningObjective: string;
  items: Array<{
    id: string;
    prompt: string;
    options?: string[];
    matchRight?: string;
    correctAnswer: string;
    explanation: string;
  }>;
  usage?: { inputTokens?: number; outputTokens?: number };
}

export interface StoryGenerationRequest {
  topicName: string;
  subjectName?: string;
  academicLevel?: string;
  length: 'short' | 'medium' | 'long';
  language: 'english' | 'hindi' | 'hinglish';
}

export interface StoryGenerationResult {
  title: string;
  sections: Array<{ heading: string; narrative: string; conceptHighlight: string }>;
  keyLearningPoints: string[];
  factualRecap: string;
  usage?: { inputTokens?: number; outputTokens?: number };
}

export interface PhotoEssayGenerationRequest {
  topicName: string;
  subjectName?: string;
  language: 'english' | 'hindi' | 'hinglish';
}

export interface PhotoEssayGenerationResult {
  title: string;
  sections: Array<{
    id: string;
    heading: string;
    caption: string;
    visualDescription: string;
    explanation: string;
  }>;
  usage?: { inputTokens?: number; outputTokens?: number };
}

export interface MindMapGenerationRequest {
  topicOrSource: string;
  subjectName?: string;
  language: 'english' | 'hindi' | 'hinglish';
}

export interface MindMapGenerationResult {
  title: string;
  nodes: Array<{ id: string; label: string; parentId: string | null; note?: string }>;
  edges: Array<{ id: string; source: string; target: string }>;
  usage?: { inputTokens?: number; outputTokens?: number };
}

export interface RootTreeGenerationRequest {
  mainConcept: string;
  subjectName?: string;
  language: 'english' | 'hindi' | 'hinglish';
}

export interface RootTreeGenerationResult {
  title: string;
  nodes: Array<{
    id: string;
    label: string;
    parentId: string | null;
    level: 'foundational' | 'prerequisite' | 'core' | 'advanced';
    whyItMatters: string;
  }>;
  usage?: { inputTokens?: number; outputTokens?: number };
}

export interface AnswerCheckRequest {
  question: string;
  studentAnswer: string;
  subjectName?: string;
  topicName?: string;
  maxMarks?: number;
  language: 'english' | 'hindi' | 'hinglish';
}

export interface AnswerCheckResult {
  estimatedScore?: string;
  strengths: string[];
  mistakes: string[];
  improvements: string[];
  modelAnswer: string;
  markingBreakdown: string[];
  disclaimer: string;
  usage?: { inputTokens?: number; outputTokens?: number };
}

export interface CompareGlossaryRequest {
  mode: 'compare' | 'glossary';
  conceptA: string;
  conceptB?: string;
  subjectName?: string;
  language: 'english' | 'hindi' | 'hinglish';
}

export interface CompareGlossaryResult {
  title: string;
  similarities?: string[];
  differences?: Array<{ criterion: string; conceptA: string; conceptB: string }>;
  glossaryTerms?: Array<{ term: string; definition: string; example: string }>;
  usage?: { inputTokens?: number; outputTokens?: number };
}
