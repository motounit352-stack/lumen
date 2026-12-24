import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Edit3, ShieldCheck, UserCircle } from 'lucide-react';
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

const BOARD_LABELS: Record<string, string> = {
  CBSE: 'CBSE',
  ICSE_CISCE: 'ICSE / CISCE',
  NIOS: 'NIOS',
  State_Board: 'State Board',
  University: 'University / College',
  Custom: 'Other / Custom',
};

const LEVEL_LABELS: Record<string, string> = {
  school: 'School (Classes 6–10)',
  senior_secondary: 'Senior Secondary (Classes 11–12)',
  university: 'College / University',
  independent: 'Independent / Other',
};

export function StudentProfilePage() {
  const navigate = useNavigate();
  const { user, profile, loading, updateProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [savedBanner, setSavedBanner] = useState(false);

  if (loading) {
    return (
      <PageContainer maxWidth="prose">
        <LoadingState rows={4} />
      </PageContainer>
    );
  }

  if (!user || !profile) {
    return (
      <PageContainer maxWidth="prose">
        <EmptyState
          icon={<UserCircle className="h-6 w-6" />}
          title="Sign in to view your Student Profile"
          description="Your academic profile, board/curriculum, custom subjects, and learning goals are private to your authenticated account."
          actionLabel="Sign in"
          onAction={() => navigate('/login')}
        />
      </PageContainer>
    );
  }

  const initials = user.displayName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const initialValues: ProfileFormValues = {
    fullName: user.displayName,
    avatarUrl: user.avatarUrl ?? '',
    educationLevel: profile.educationLevel,
    boardOrCurriculum: profile.boardOrCurriculum,
    boardLabel: profile.boardLabel ?? '',
    gradeOrCourse: profile.gradeOrCourse ?? '',
    semester: profile.semester ?? '',
    institutionName: profile.institutionName ?? '',
    subjects: profile.subjects ?? [],
    preferredLanguage: profile.preferredLanguage,
    explanationMode: profile.explanationMode,
    learningGoals: profile.learningGoals ?? '',
    dailyGoalMinutes: profile.studyPreferences?.dailyGoalMinutes ?? 60,
    preferredStudyTime: profile.studyPreferences?.preferredStudyTime ?? 'flexible',
  };

  const handleSave = async (values: ProfileFormValues) => {
    setError('');
    setSavedBanner(false);
    setSubmitting(true);
    try {
      await updateProfile({
        fullName: values.fullName,
        avatarUrl: values.avatarUrl,
        educationLevel: values.educationLevel,
        boardOrCurriculum: values.boardOrCurriculum,
        boardLabel: values.boardLabel,
        gradeOrCourse: values.gradeOrCourse,
        semester: values.semester,
        institutionName: values.institutionName,
        subjects: values.subjects,
        preferredLanguage: values.preferredLanguage,
        learningGoals: values.learningGoals,
        studyPreferences: {
          dailyGoalMinutes: values.dailyGoalMinutes,
          preferredStudyTime: values.preferredStudyTime,
        },
        onboardingCompleted: true,
      });
      setEditing(false);
      setSavedBanner(true);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to save profile.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageContainer maxWidth="prose">
      <div className="space-y-6">
        {savedBanner && (
          <div
            role="status"
            className="flex items-center gap-2.5 rounded-[12px] border border-[#15803D]/30 bg-[#DCFCE7] px-4 py-3 text-sm text-[#14532D]"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Your student profile has been updated.</span>
          </div>
        )}

        <Card variant="elevated" padding="lg">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.displayName}
                  className="h-14 w-14 rounded-full object-cover border border-[#C7C4D8]"
                />
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#EEF2FF] text-base font-semibold text-[#3525CD]">
                  {initials}
                </div>
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-semibold text-[#1B1B24]">{user.displayName}</h1>
                  <Badge tone="primary">{user.subscriptionTier}</Badge>
                </div>
                <p className="text-sm text-[#464555]">{user.email}</p>
                <p className="mt-1 text-xs text-[#464555]">
                  {LEVEL_LABELS[profile.educationLevel]} •{' '}
                  {BOARD_LABELS[profile.boardOrCurriculum]}
                  {profile.boardLabel ? ` (${profile.boardLabel})` : ''}
                </p>
              </div>
            </div>

            {!editing && (
              <Button variant="secondary" onClick={() => setEditing(true)}>
                <Edit3 className="h-4 w-4" aria-hidden="true" />
                Edit Profile
              </Button>
            )}
          </div>
        </Card>

        {editing ? (
          <Card variant="elevated" padding="lg">
            <h2 className="text-base font-semibold text-[#1B1B24]">Edit Student Profile</h2>
            {error && (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2.5 rounded-[10px] border border-[#BA1A1A]/30 bg-[#FFDAD6]/40 px-3.5 py-2.5 text-sm text-[#93000A]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}
            <div className="mt-4">
              <ProfileEditorForm
                initialValues={initialValues}
                submitLabel="Save Profile"
                submitting={submitting}
                onSubmit={handleSave}
                onCancel={() => {
                  setEditing(false);
                  setError('');
                }}
              />
            </div>
          </Card>
        ) : (
          <>
            <Card variant="elevated" padding="lg">
              <h2 className="text-base font-semibold text-[#1B1B24]">Academic Context</h2>
              <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
                <div>
                  <dt className="text-xs font-medium text-[#464555]">Class / Grade / Course</dt>
                  <dd className="mt-0.5 text-[#1B1B24]">
                    {profile.gradeOrCourse || 'Not specified (optional)'}
                    {profile.semester ? ` • ${profile.semester}` : ''}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[#464555]">Institution</dt>
                  <dd className="mt-0.5 text-[#1B1B24]">
                    {profile.institutionName || 'Not specified (optional)'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[#464555]">Preferred Language</dt>
                  <dd className="mt-0.5 capitalize text-[#1B1B24]">{profile.preferredLanguage}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[#464555]">Study Preference</dt>
                  <dd className="mt-0.5 text-[#1B1B24]">
                    {profile.studyPreferences?.dailyGoalMinutes ?? 60} mins/day •{' '}
                    <span className="capitalize">
                      {profile.studyPreferences?.preferredStudyTime ?? 'flexible'}
                    </span>
                  </dd>
                </div>
              </dl>

              <div className="mt-5">
                <p className="text-xs font-medium text-[#464555]">Subjects</p>
                {profile.subjects.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {profile.subjects.map((sub) => (
                      <Badge key={sub} tone="primary">
                        {sub}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1 text-sm text-[#464555]">
                    No subjects selected yet. Click Edit Profile to add your subjects.
                  </p>
                )}
              </div>
            </Card>

            <Card variant="elevated" padding="lg">
              <h2 className="text-base font-semibold text-[#1B1B24]">Learning Goals</h2>
              <p className="mt-2 text-sm text-[#464555]">
                {profile.learningGoals || 'No learning goal added yet (optional).'}
              </p>
            </Card>
          </>
        )}

        <Card variant="recessed" padding="md" className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#3525CD]" aria-hidden="true" />
          <div className="text-xs text-[#464555]">
            <strong>Data Minimization:</strong> Lumen AI never requires phone numbers, home
            addresses, or public profiles. Manage password, logout, and deletion controls in{' '}
            <Link to="/settings" className="font-medium text-[#3525CD] hover:underline">
              Settings
            </Link>
            .
          </div>
        </Card>
      </div>
    </PageContainer>
  );
}
