import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, GraduationCap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiClientError } from '../lib/api';
import {
  ProfileEditorForm,
  type ProfileFormValues,
} from '../components/profile/ProfileEditorForm';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { PageContainer } from '../components/ui/PageContainer';
import { EmptyState, LoadingState } from '../components/ui/StateViews';

export function OnboardingPage() {
  const navigate = useNavigate();
  const { user, profile, loading, updateProfile } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (loading) {
    return (
      <PageContainer maxWidth="prose">
        <LoadingState rows={4} />
      </PageContainer>
    );
  }

  if (!user) {
    return (
      <PageContainer maxWidth="prose">
        <EmptyState
          icon={<GraduationCap className="h-6 w-6" />}
          title="Sign in to set up your student profile"
          description="Create an account or sign in to personalize your academic board, subjects, and preferred language."
          actionLabel="Sign in"
          onAction={() => navigate('/login')}
        />
      </PageContainer>
    );
  }

  const initialValues: ProfileFormValues = {
    fullName: user.displayName,
    avatarUrl: user.avatarUrl ?? '',
    educationLevel: profile?.educationLevel ?? 'school',
    boardOrCurriculum: profile?.boardOrCurriculum ?? 'Custom',
    boardLabel: profile?.boardLabel ?? '',
    gradeOrCourse: profile?.gradeOrCourse ?? '',
    semester: profile?.semester ?? '',
    institutionName: profile?.institutionName ?? '',
    subjects: profile?.subjects ?? [],
    preferredLanguage: profile?.preferredLanguage ?? 'english',
    explanationMode: profile?.explanationMode ?? 'full_explanation',
    learningGoals: profile?.learningGoals ?? '',
    dailyGoalMinutes: profile?.studyPreferences?.dailyGoalMinutes ?? 60,
    preferredStudyTime: profile?.studyPreferences?.preferredStudyTime ?? 'flexible',
  };

  const handleSave = async (values: ProfileFormValues) => {
    setError('');
    setSubmitting(true);
    try {
      await updateProfile({
        fullName: values.fullName,
        educationLevel: values.educationLevel,
        boardOrCurriculum: values.boardOrCurriculum,
        boardLabel: values.boardLabel || undefined,
        gradeOrCourse: values.gradeOrCourse || undefined,
        semester: values.semester || undefined,
        institutionName: values.institutionName || undefined,
        subjects: values.subjects,
        preferredLanguage: values.preferredLanguage,
        learningGoals: values.learningGoals || undefined,
        studyPreferences: {
          dailyGoalMinutes: values.dailyGoalMinutes,
          preferredStudyTime: values.preferredStudyTime,
        },
        onboardingCompleted: true,
      });
      navigate('/student-profile');
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Could not save profile.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSkip = async () => {
    setSubmitting(true);
    try {
      await updateProfile({ onboardingCompleted: true });
      navigate('/');
    } catch {
      navigate('/');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageContainer maxWidth="prose">
      <Card variant="elevated" padding="lg">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Badge tone="primary">Student Profile Setup</Badge>
            <h1 className="mt-2.5 text-2xl font-semibold text-[#1B1B24]">
              Personalize your learning workspace
            </h1>
            <p className="mt-1 text-sm text-[#464555]">
              All academic fields are flexible and optional—you can skip now and update them
              anytime in Student Profile.
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={handleSkip} disabled={submitting}>
            Skip for now
          </Button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-[10px] border border-[#BA1A1A]/30 bg-[#FFDAD6]/40 px-3.5 py-2.5 text-sm text-[#93000A]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-6">
          <ProfileEditorForm
            initialValues={initialValues}
            submitLabel="Save & Continue"
            submitting={submitting}
            onSubmit={handleSave}
            showFullIdentityFields={false}
          />
        </div>

        <p className="mt-4 text-xs text-[#6E6C7E]">
          Need to adjust account security? Visit{' '}
          <Link to="/settings" className="text-[#3525CD] hover:underline">
            Settings
          </Link>
          .
        </p>
      </Card>
    </PageContainer>
  );
}
