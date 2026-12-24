import type { LucideIcon } from 'lucide-react';
import {
  Archive,
  BarChart3,
  BookOpenText,
  CalendarDays,
  ClipboardCheck,
  Clock,
  FileCheck2,
  Gamepad2,
  GitFork,
  GraduationCap,
  Images,
  Layers,
  LayoutDashboard,
  Library,
  MessageCircleQuestion,
  Network,
  NotebookPen,
  RefreshCw,
  RotateCcw,
  Scale,
  Settings,
  Timer,
  UserCircle,
} from 'lucide-react';

export type NavGroupId =
  | 'MY LEARNING'
  | 'LEARN VISUALLY'
  | 'EXAM PREPARATION'
  | 'PRODUCTIVITY'
  | 'ACCOUNT';

export type ModulePriority = 'P0' | 'P1' | 'P2';

export interface ModuleMeta {
  id: number;
  slug: string;
  path: string;
  name: string;
  group: NavGroupId;
  priority: ModulePriority;
  icon: LucideIcon;
  tagline: string;
  description: string;
  stitchReference?: string;
  phaseStatus: 'Live Shell (Demo)' | 'MVP — Phase 2 Build' | 'Coming Soon (Phase 2)' | 'Coming Soon (Phase 3)';
  plannedCapabilities: string[];
  connectedTo: string[];
}

export const NAV_GROUPS: NavGroupId[] = [
  'MY LEARNING',
  'LEARN VISUALLY',
  'EXAM PREPARATION',
  'PRODUCTIVITY',
  'ACCOUNT',
];

export const LUMEN_MODULES: ModuleMeta[] = [
  {
    id: 1,
    slug: 'dashboard',
    path: '/',
    name: 'Dashboard',
    group: 'MY LEARNING',
    priority: 'P0',
    icon: LayoutDashboard,
    tagline: 'Your calm daily learning hub',
    description:
      'Personalized overview of today’s planned tasks, upcoming exams, recent study items, and evidence-based next actions.',
    stitchReference: '1._dashboard',
    phaseStatus: 'Live Shell (Demo)',
    plannedCapabilities: [
      'Real-data activity cards (no fake streaks or XP)',
      'Interactive today’s tasks synced with Study Planner',
      'Evidence-backed recommendations with explicit reasons',
      'Guided First-Use Empty State for new students',
    ],
    connectedTo: ['Study Planner', 'Doubt Box', 'Quiz & Tests', 'Mistake Bank'],
  },
  {
    id: 2,
    slug: 'study-planner',
    path: '/study-planner',
    name: 'Study Planner',
    group: 'MY LEARNING',
    priority: 'P0',
    icon: CalendarDays,
    tagline: 'Turn exam dates into realistic daily schedules',
    description:
      'Manage subjects, exam dates, and available study hours with Daily/Weekly views, overlap warnings, and editable AI weekly drafts.',
    stitchReference: '2._study_planner',
    phaseStatus: 'MVP — Phase 2 Build',
    plannedCapabilities: [
      'Manual task CRUD with duration and priority',
      'Daily and Weekly schedule views',
      'Editable AI-suggested weekly plan requiring student confirmation',
      'Transparent overdue task handling (no silent auto-rescheduling)',
    ],
    connectedTo: ['My Subjects & Syllabus', 'Dashboard', 'Focus Room'],
  },
  {
    id: 3,
    slug: 'doubt-box',
    path: '/doubt-box',
    name: 'Doubt Box',
    group: 'MY LEARNING',
    priority: 'P0',
    icon: MessageCircleQuestion,
    tagline: 'Structured AI explanations in English, Hindi & Hinglish',
    description:
      'Ask academic questions and receive step-by-step explanations, examples, and guided hints tailored to your class and language.',
    stitchReference: '3._doubt_box',
    phaseStatus: 'MVP — Phase 2 Build',
    plannedCapabilities: [
      'Text Q&A with English, Hindi, and Hinglish support',
      'Guided Hint vs. Full Explanation modes',
      'One-click Save to Smart Notes, Generate Flashcards & Quiz',
      'Conversation history with provenance badges & report action',
    ],
    connectedTo: ['Smart Notes', 'Flashcards', 'Quiz & Tests', 'My Subjects & Syllabus'],
  },
  {
    id: 4,
    slug: 'smart-notes',
    path: '/smart-notes',
    name: 'Smart Notes',
    group: 'MY LEARNING',
    priority: 'P0',
    icon: NotebookPen,
    tagline: 'Organize, search, and summarize your study knowledge',
    description:
      'Rich text notebook organized by subject, folder, and tags—preserving context from saved Doubt Box explanations.',
    stitchReference: '4._smart_notes',
    phaseStatus: 'MVP — Phase 2 Build',
    plannedCapabilities: [
      'Create, edit, search, and delete notes',
      'Folders, tags, and subject organization',
      'Non-destructive AI summary preview',
      'Direct Flashcards and Quiz generation from notes',
    ],
    connectedTo: ['Doubt Box', 'Flashcards', 'Quiz & Tests', 'My Study Library'],
  },
  {
    id: 5,
    slug: 'flashcards',
    path: '/flashcards',
    name: 'Flashcards',
    group: 'MY LEARNING',
    priority: 'P0',
    icon: Layers,
    tagline: 'Active recall decks generated from your notes and doubts',
    description:
      'Build or generate editable front/back card sets and review them with confidence ratings (Again, Hard, Good, Easy).',
    stitchReference: '5._flashcards',
    phaseStatus: 'MVP — Phase 2 Build',
    plannedCapabilities: [
      'Manual deck & card CRUD',
      'Editable AI card drafts from topics, notes, or Doubt Box answers',
      'Accessible front/back flip stage',
      'P1: Spaced repetition scheduling & daily review queue',
    ],
    connectedTo: ['Smart Notes', 'Doubt Box', 'Revision Center'],
  },
  {
    id: 6,
    slug: 'quiz-tests',
    path: '/quiz-tests',
    name: 'Quiz & Tests',
    group: 'MY LEARNING',
    priority: 'P0',
    icon: ClipboardCheck,
    tagline: 'Topic practice with server-verified scoring and explanations',
    description:
      'Configure topic-based MCQ quizzes with immediate post-submission explanations, attempt history, and automatic mistake capture.',
    stitchReference: '6._quiz_tests',
    phaseStatus: 'MVP — Phase 2 Build',
    plannedCapabilities: [
      'Configurable subject, topic, difficulty, language & count',
      'Server-side scoring from stored answer keys',
      'Detailed per-question explanations post-submission',
      'Automatic Mistake Bank capture for wrong answers',
    ],
    connectedTo: ['Mistake Bank', 'Smart Notes', 'Dashboard'],
  },
  {
    id: 7,
    slug: 'mistake-bank',
    path: '/mistake-bank',
    name: 'Mistake Bank',
    group: 'MY LEARNING',
    priority: 'P0',
    icon: RotateCcw,
    tagline: 'Turn wrong answers into targeted revision',
    description:
      'Review incorrect quiz answers side-by-side with explanations, retry individual questions, or generate focused revision quizzes.',
    stitchReference: '7._mistake_bank',
    phaseStatus: 'MVP — Phase 2 Build',
    plannedCapabilities: [
      'Auto-captured wrong answers from Quiz & Tests',
      'Manual add/remove without deleting original quiz attempts',
      'Side-by-side Your Answer vs. Correct Answer comparison',
      'Individual retry & targeted Revision Quiz generation',
    ],
    connectedTo: ['Quiz & Tests', 'Doubt Box', 'Revision Center'],
  },
  {
    id: 8,
    slug: 'game-studio',
    path: '/game-studio',
    name: 'Game Studio',
    group: 'LEARN VISUALLY',
    priority: 'P2',
    icon: Gamepad2,
    tagline: 'Template-based interactive revision mini-games',
    description:
      'Topic-focused educational games (match pairs, word puzzles, concept sorting, quick recall) with clear objectives and private scores.',
    phaseStatus: 'Coming Soon (Phase 3)',
    plannedCapabilities: [
      'Curated reusable templates (no unrestricted AI game engine)',
      'Explicit learning objective before every round',
      'Keyboard-accessible matching & sorting',
      'Private score history without public leaderboards',
    ],
    connectedTo: ['Flashcards', 'Smart Notes', 'My Study Library'],
  },
  {
    id: 9,
    slug: 'storyteller',
    path: '/storyteller',
    name: 'Storyteller',
    group: 'LEARN VISUALLY',
    priority: 'P2',
    icon: BookOpenText,
    tagline: 'Understand abstract concepts through labeled narratives',
    description:
      'Generates structured educational stories in English, Hindi, or Hinglish—always separating fictional analogies from factual recaps.',
    phaseStatus: 'Coming Soon (Phase 3)',
    plannedCapabilities: [
      'Level- and language-adapted narrative generation',
      'Prominent Fictional Analogy label distinct from Factual Recap',
      'Highlighted inline syllabus concepts',
      'Save to Smart Notes & optional understanding quiz',
    ],
    connectedTo: ['Smart Notes', 'Quiz & Tests', 'My Study Library'],
  },
  {
    id: 10,
    slug: 'photo-essay',
    path: '/photo-essay',
    name: 'Photo Essay',
    group: 'LEARN VISUALLY',
    priority: 'P2',
    icon: Images,
    tagline: 'Sequential visual breakdowns with transparent provenance',
    description:
      'Editable multi-panel visual sequences with captions, takeaways, and clear AI-illustration vs. documentary-photo labeling.',
    phaseStatus: 'Coming Soon (Phase 3)',
    plannedCapabilities: [
      'Editable captions and reorderable panel sequences',
      'Clear provenance labels (AI Illustration vs. Sourced Photo)',
      'Accessible alt-text descriptions on every panel',
      'Save to My Study Library',
    ],
    connectedTo: ['My Study Library', 'Smart Notes'],
  },
  {
    id: 11,
    slug: 'mind-map',
    path: '/mind-map',
    name: 'Mind Map',
    group: 'LEARN VISUALLY',
    priority: 'P1',
    icon: Network,
    tagline: 'Visual concept branching with accessible text outline',
    description:
      'Generate and edit branching topic maps with expand/collapse nodes and a synchronized Text Outline view for mobile and keyboard users.',
    phaseStatus: 'Coming Soon (Phase 2)',
    plannedCapabilities: [
      'Editable central node, branches, and subtopics',
      'Synchronized accessible Text Outline fallback',
      'Save maps to My Study Library',
      'Send outline directly to Smart Notes',
    ],
    connectedTo: ['Smart Notes', 'My Study Library', 'Quiz & Tests'],
  },
  {
    id: 12,
    slug: 'root-tree',
    path: '/root-tree',
    name: 'Root Tree',
    group: 'LEARN VISUALLY',
    priority: 'P1',
    icon: GitFork,
    tagline: 'Prerequisite and chapter-to-subtopic hierarchy',
    description:
      'Explore Subject → Chapter → Topic → Subtopic trees with prerequisite links, custom topics, and honest curriculum status labels.',
    phaseStatus: 'Coming Soon (Phase 2)',
    plannedCapabilities: [
      '4-level expandable hierarchy with prerequisite links',
      'Student-controlled status (Not Started / Learning / Practising / Completed)',
      'Custom topics for unsupported or university curricula',
      'Honest curriculum coverage badges',
    ],
    connectedTo: ['My Subjects & Syllabus', 'Doubt Box', 'Quiz & Tests'],
  },
  {
    id: 13,
    slug: 'answer-checker',
    path: '/answer-checker',
    name: 'Answer Checker',
    group: 'EXAM PREPARATION',
    priority: 'P1',
    icon: FileCheck2,
    tagline: 'Formative written-answer feedback with rubric support',
    description:
      'Evaluate descriptive answers for key points, missing concepts, and clarity—with estimated scores shown only when a rubric is provided.',
    phaseStatus: 'Coming Soon (Phase 2)',
    plannedCapabilities: [
      'Qualitative feedback on relevance, completeness & clarity',
      'Rubric-gated estimated score (omitted when no rubric exists)',
      'Prominent non-official AI feedback disclaimer',
      'Edit & resubmit with draft comparison',
    ],
    connectedTo: ['Smart Notes', 'Revision Center', 'Doubt Box'],
  },
  {
    id: 14,
    slug: 'compare-glossary',
    path: '/compare-glossary',
    name: 'Compare & Glossary',
    group: 'EXAM PREPARATION',
    priority: 'P1',
    icon: Scale,
    tagline: 'Side-by-side concept comparisons & personal glossary',
    description:
      'Clarify confusing concept pairs in structured comparison tables and build a searchable, subject-aware terminology glossary.',
    phaseStatus: 'Coming Soon (Phase 2)',
    plannedCapabilities: [
      'Structured comparison tables (Definitions, Similarities, Differences, Examples)',
      'Searchable personal subject glossary',
      'English, Hindi, and Hinglish support',
      'Save terms to Smart Notes or Flashcards',
    ],
    connectedTo: ['Smart Notes', 'Flashcards', 'My Subjects & Syllabus'],
  },
  {
    id: 15,
    slug: 'mock-exams',
    path: '/mock-exams',
    name: 'Mock Exams',
    group: 'EXAM PREPARATION',
    priority: 'P1',
    icon: Timer,
    tagline: 'Timed exam simulation with mark-for-review & auto-submit',
    description:
      'Practise exam pacing under timed conditions with a question palette, mark-for-review flags, server-side scoring, and auto-submit on expiry.',
    phaseStatus: 'Coming Soon (Phase 2)',
    plannedCapabilities: [
      'Configurable subject, topics, duration, and question count',
      'Countdown timer & question navigation palette',
      'Mark-for-review & auto-submit on timer expiry',
      'Attempt history & Mistake Bank sync',
    ],
    connectedTo: ['Quiz & Tests', 'Mistake Bank', 'Progress & Analytics'],
  },
  {
    id: 16,
    slug: 'previous-year-papers',
    path: '/previous-year-papers',
    name: 'Previous Year Papers',
    group: 'EXAM PREPARATION',
    priority: 'P2',
    icon: Archive,
    tagline: 'Organize and practise rights-cleared past papers',
    description:
      'Upload and organize past examination papers you have rights to use by board, subject, and year—with transparent provenance labels.',
    phaseStatus: 'Coming Soon (Phase 3)',
    plannedCapabilities: [
      'Private upload with mandatory rights attestation',
      'Filter by board/course, subject, year & exam',
      'Provenance badges (never auto-labeled Official)',
      'Split-pane practice view',
    ],
    connectedTo: ['My Study Library', 'My Subjects & Syllabus', 'Mistake Bank'],
  },
  {
    id: 17,
    slug: 'revision-center',
    path: '/revision-center',
    name: 'Revision Center',
    group: 'EXAM PREPARATION',
    priority: 'P1',
    icon: RefreshCw,
    tagline: 'Prioritized revision queue with clear reasons',
    description:
      'Combines due flashcards, open Mistake Bank items, weak quiz topics, and upcoming planner tasks into one explainable queue.',
    phaseStatus: 'Coming Soon (Phase 2)',
    plannedCapabilities: [
      'Unified queue across Flashcards, Mistakes, Quizzes & Planner',
      'Explicit "Why Recommended" rationale on every item',
      'Filter by subject, topic & due date',
      'Complete or snooze actions',
    ],
    connectedTo: ['Flashcards', 'Mistake Bank', 'Study Planner', 'Quiz & Tests'],
  },
  {
    id: 18,
    slug: 'focus-room',
    path: '/focus-room',
    name: 'Focus Room',
    group: 'PRODUCTIVITY',
    priority: 'P1',
    icon: Clock,
    tagline: 'Calm Pomodoro & custom study timer logging real sessions',
    description:
      'Distraction-free focus timer with 25/5 and custom presets, optional subject/task linking, and accurate daily/weekly focus totals.',
    phaseStatus: 'Coming Soon (Phase 2)',
    plannedCapabilities: [
      'Pomodoro presets & custom durations',
      'Start, pause, resume, reset & save controls',
      'Optional subject & Study Planner task linking',
      'User-controlled sound & notification toggles',
    ],
    connectedTo: ['Study Planner', 'Progress & Analytics', 'Dashboard'],
  },
  {
    id: 19,
    slug: 'progress-analytics',
    path: '/progress-analytics',
    name: 'Progress & Analytics',
    group: 'PRODUCTIVITY',
    priority: 'P1',
    icon: BarChart3,
    tagline: 'Truthful charts & topic breakdowns from recorded data',
    description:
      'Visualizes real Focus Room hours, quiz accuracy, task completion, and topic performance with sample counts and formula disclosures.',
    phaseStatus: 'Coming Soon (Phase 2)',
    plannedCapabilities: [
      'Metrics strictly from saved Focus, Quiz & Planner records',
      'Sample counts (n) and "How this is calculated" notes',
      'Accessible data table view alongside charts',
      'Honest "Insufficient data" thresholds',
    ],
    connectedTo: ['Focus Room', 'Quiz & Tests', 'Study Planner', 'Mistake Bank'],
  },
  {
    id: 20,
    slug: 'study-library',
    path: '/study-library',
    name: 'My Study Library',
    group: 'PRODUCTIVITY',
    priority: 'P0',
    icon: Library,
    tagline: 'One searchable home for all saved notes, cards & materials',
    description:
      'Unified repository indexing your Smart Notes, Flashcard sets, saved Doubt Box explanations, and (in Phase 2) uploaded documents.',
    phaseStatus: 'MVP — Phase 2 Build',
    plannedCapabilities: [
      'Unified search & filter by subject, type, and date',
      'Direct open into owning module or delete',
      'Per-user private access controls',
      'P1: Validated document uploads with processing status',
    ],
    connectedTo: ['Smart Notes', 'Flashcards', 'Doubt Box'],
  },
  {
    id: 21,
    slug: 'subjects-syllabus',
    path: '/subjects-syllabus',
    name: 'My Subjects & Syllabus',
    group: 'PRODUCTIVITY',
    priority: 'P0',
    icon: GraduationCap,
    tagline: 'Flexible Indian boards, university courses & custom topics',
    description:
      'Configure CBSE, ICSE/CISCE, NIOS, State Board, University, or Custom curricula with custom subjects and honest coverage badges.',
    phaseStatus: 'MVP — Phase 2 Build',
    plannedCapabilities: [
      'Education level & board/curriculum selector',
      'Add, edit, and archive custom subjects and topics',
      'Honest coverage badges (Verified / Partially Mapped / User-Defined / Not Yet Available)',
      'Instant context sync across Doubt Box, Notes & Planner',
    ],
    connectedTo: ['Student Profile', 'Doubt Box', 'Study Planner', 'Root Tree'],
  },
  {
    id: 22,
    slug: 'settings',
    path: '/settings',
    name: 'Settings',
    group: 'ACCOUNT',
    priority: 'P0',
    icon: Settings,
    tagline: 'Language, notifications, privacy, security & usage controls',
    description:
      'Manage preferred explanation language, opt-in notifications, data privacy & export/deletion requests, account security, and AI usage.',
    phaseStatus: 'MVP — Phase 2 Build',
    plannedCapabilities: [
      'Preferred language (English / Hindi / Hinglish) & Tutor mode',
      'Granular opt-in notification preferences',
      'Privacy controls, data export & account deletion flow',
      'Personal AI usage & quota visibility',
    ],
    connectedTo: ['Student Profile', 'Doubt Box'],
  },
  {
    id: 23,
    slug: 'student-profile',
    path: '/student-profile',
    name: 'Student Profile',
    group: 'ACCOUNT',
    priority: 'P0',
    icon: UserCircle,
    tagline: 'Your academic identity, language & learning goals',
    description:
      'Minimal, student-controlled profile storing display name, optional avatar, education summary, preferred language, and personal goals.',
    phaseStatus: 'MVP — Phase 2 Build',
    plannedCapabilities: [
      'Edit display name, initials/avatar & preferred language',
      'Add or update personal learning goals',
      'Quick link to My Subjects & Syllabus',
      'Strict data minimization (no unnecessary personal fields)',
    ],
    connectedTo: ['My Subjects & Syllabus', 'Settings', 'Dashboard'],
  },
];

export function getModuleByPath(pathname: string): ModuleMeta | undefined {
  return LUMEN_MODULES.find((mod) => mod.path === pathname);
}
