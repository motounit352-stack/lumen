export interface DemoTask {
  id: string;
  title: string;
  subject: string;
  durationMin: number;
  priority: 'High' | 'Medium' | 'Normal';
  completed: boolean;
}

export interface DemoExam {
  id: string;
  title: string;
  dateLabel: string;
  daysLeft: number;
}

export interface DemoSubjectCard {
  id: string;
  name: string;
  coverageStatus: 'User-Defined' | 'Partially Mapped';
  notesCount: number;
  quizzesCount: number;
}

export interface DemoRecentItem {
  id: string;
  title: string;
  module: string;
  path: string;
  timestamp: string;
}

export const DEMO_STUDENT = {
  displayName: 'Aarav Sharma',
  initials: 'AS',
  academicContext: 'Class 12 • CBSE',
  preferredLanguage: 'Hinglish',
};

export const INITIAL_DEMO_TASKS: DemoTask[] = [
  {
    id: 'task-1',
    title: 'Electrostatics — Solve 10 NCERT numericals',
    subject: 'Physics',
    durationMin: 45,
    priority: 'High',
    completed: true,
  },
  {
    id: 'task-2',
    title: 'Aldehydes & Ketones — Named reactions flashcards',
    subject: 'Chemistry',
    durationMin: 30,
    priority: 'Medium',
    completed: false,
  },
  {
    id: 'task-3',
    title: 'Retry 3 missed Integration questions in Mistake Bank',
    subject: 'Mathematics',
    durationMin: 25,
    priority: 'High',
    completed: false,
  },
];

export const DEMO_EXAMS: DemoExam[] = [
  { id: 'exam-1', title: 'Physics Pre-Board', dateLabel: '4 Jan', daysLeft: 12 },
  { id: 'exam-2', title: 'Chemistry Pre-Board', dateLabel: '8 Jan', daysLeft: 16 },
];

export const DEMO_SUBJECTS: DemoSubjectCard[] = [
  {
    id: 'sub-1',
    name: 'Physics',
    coverageStatus: 'Partially Mapped',
    notesCount: 6,
    quizzesCount: 3,
  },
  {
    id: 'sub-2',
    name: 'Chemistry',
    coverageStatus: 'User-Defined',
    notesCount: 4,
    quizzesCount: 2,
  },
  {
    id: 'sub-3',
    name: 'Mathematics',
    coverageStatus: 'Partially Mapped',
    notesCount: 5,
    quizzesCount: 3,
  },
];

export const DEMO_RECENT_ACTIVITY: DemoRecentItem[] = [
  {
    id: 'rec-1',
    title: 'Saved Inclined Plane notes from Doubt Box',
    module: 'Smart Notes',
    path: '/smart-notes',
    timestamp: 'Sample • 1h ago',
  },
  {
    id: 'rec-2',
    title: 'Completed Integration by Parts Quiz (8/10)',
    module: 'Quiz & Tests',
    path: '/quiz-tests',
    timestamp: 'Sample • Yesterday',
  },
  {
    id: 'rec-3',
    title: 'Reviewed 12 Organic Chemistry Flashcards',
    module: 'Flashcards',
    path: '/flashcards',
    timestamp: 'Sample • 2 days ago',
  },
];
