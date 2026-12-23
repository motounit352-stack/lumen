import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/shell/AppShell';
import { PageContainer } from './components/ui/PageContainer';
import { LoadingState } from './components/ui/StateViews';
import { AuthProvider } from './context/AuthContext';
import { LUMEN_MODULES } from './data/modules';
import { DashboardPage } from './pages/DashboardPage';
import { ModulePlaceholderPage } from './pages/ModulePlaceholderPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { LoginPage } from './pages/auth/LoginPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { SignUpPage } from './pages/auth/SignUpPage';

const AnswerCheckerPage = lazy(() => import('./pages/AnswerCheckerPage').then((m) => ({ default: m.AnswerCheckerPage })));
const CompareGlossaryPage = lazy(() => import('./pages/CompareGlossaryPage').then((m) => ({ default: m.CompareGlossaryPage })));
const DoubtBoxPage = lazy(() => import('./pages/DoubtBoxPage').then((m) => ({ default: m.DoubtBoxPage })));
const FlashcardsPage = lazy(() => import('./pages/FlashcardsPage').then((m) => ({ default: m.FlashcardsPage })));
const FocusRoomPage = lazy(() => import('./pages/FocusRoomPage').then((m) => ({ default: m.FocusRoomPage })));
const GameStudioPage = lazy(() => import('./pages/GameStudioPage').then((m) => ({ default: m.GameStudioPage })));
const MindMapPage = lazy(() => import('./pages/MindMapPage').then((m) => ({ default: m.MindMapPage })));
const MistakeBankPage = lazy(() => import('./pages/MistakeBankPage').then((m) => ({ default: m.MistakeBankPage })));
const MockExamsPage = lazy(() => import('./pages/MockExamsPage').then((m) => ({ default: m.MockExamsPage })));
const MyStudyLibraryPage = lazy(() => import('./pages/MyStudyLibraryPage').then((m) => ({ default: m.MyStudyLibraryPage })));
const OnboardingPage = lazy(() => import('./pages/OnboardingPage').then((m) => ({ default: m.OnboardingPage })));
const PhotoEssayPage = lazy(() => import('./pages/PhotoEssayPage').then((m) => ({ default: m.PhotoEssayPage })));
const PreviousYearPapersPage = lazy(() => import('./pages/PreviousYearPapersPage').then((m) => ({ default: m.PreviousYearPapersPage })));
const ProgressAnalyticsPage = lazy(() => import('./pages/ProgressAnalyticsPage').then((m) => ({ default: m.ProgressAnalyticsPage })));
const QuizTestsPage = lazy(() => import('./pages/QuizTestsPage').then((m) => ({ default: m.QuizTestsPage })));
const RevisionCenterPage = lazy(() => import('./pages/RevisionCenterPage').then((m) => ({ default: m.RevisionCenterPage })));
const RootTreePage = lazy(() => import('./pages/RootTreePage').then((m) => ({ default: m.RootTreePage })));
const SettingsPage = lazy(() => import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const SmartNotesPage = lazy(() => import('./pages/SmartNotesPage').then((m) => ({ default: m.SmartNotesPage })));
const StorytellerPage = lazy(() => import('./pages/StorytellerPage').then((m) => ({ default: m.StorytellerPage })));
const StudentProfilePage = lazy(() => import('./pages/StudentProfilePage').then((m) => ({ default: m.StudentProfilePage })));
const StudyPlannerPage = lazy(() => import('./pages/StudyPlannerPage').then((m) => ({ default: m.StudyPlannerPage })));

const DEDICATED_PATHS = new Set([
  '/',
  '/study-planner',
  '/doubt-box',
  '/smart-notes',
  '/flashcards',
  '/quiz-tests',
  '/mistake-bank',
  '/game-studio',
  '/storyteller',
  '/photo-essay',
  '/mind-map',
  '/root-tree',
  '/answer-checker',
  '/compare-glossary',
  '/mock-exams',
  '/previous-year-papers',
  '/study-library',
  '/revision-center',
  '/focus-room',
  '/progress-analytics',
  '/student-profile',
  '/settings',
]);

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<PageContainer><LoadingState rows={4} /></PageContainer>}>
          <Routes>
          {/* Standalone Auth Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          {/* Workspace Shell Routes */}
          <Route
            path="*"
            element={
              <AppShell>
                <Routes>
                  <Route path="/" element={<DashboardPage />} />
                  <Route path="/onboarding" element={<OnboardingPage />} />
                  <Route path="/study-planner" element={<StudyPlannerPage />} />
                  <Route path="/doubt-box" element={<DoubtBoxPage />} />
                  <Route path="/smart-notes" element={<SmartNotesPage />} />
                  <Route path="/flashcards" element={<FlashcardsPage />} />
                  <Route path="/quiz-tests" element={<QuizTestsPage />} />
                  <Route path="/mistake-bank" element={<MistakeBankPage />} />
                  <Route path="/game-studio" element={<GameStudioPage />} />
                  <Route path="/storyteller" element={<StorytellerPage />} />
                  <Route path="/photo-essay" element={<PhotoEssayPage />} />
                  <Route path="/mind-map" element={<MindMapPage />} />
                  <Route path="/root-tree" element={<RootTreePage />} />
                  <Route path="/answer-checker" element={<AnswerCheckerPage />} />
                  <Route path="/compare-glossary" element={<CompareGlossaryPage />} />
                  <Route path="/mock-exams" element={<MockExamsPage />} />
                  <Route path="/previous-year-papers" element={<PreviousYearPapersPage />} />
                  <Route path="/revision-center" element={<RevisionCenterPage />} />
                  <Route path="/focus-room" element={<FocusRoomPage />} />
                  <Route path="/progress-analytics" element={<ProgressAnalyticsPage />} />
                  <Route path="/study-library" element={<MyStudyLibraryPage />} />
                  <Route path="/student-profile" element={<StudentProfilePage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  {LUMEN_MODULES.filter((mod) => !DEDICATED_PATHS.has(mod.path)).map((mod) => (
                    <Route
                      key={mod.id}
                      path={mod.path}
                      element={<ModulePlaceholderPage module={mod} />}
                    />
                  ))}
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </AppShell>
            }
          />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
