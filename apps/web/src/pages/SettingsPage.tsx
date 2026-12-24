import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Lock,
  LogOut,
  Settings as SettingsIcon,
  Trash2,
} from 'lucide-react';
import { useAuth, type StudentProfile } from '../context/AuthContext';
import { ApiClientError, apiRequest } from '../lib/api';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Dialog } from '../components/ui/Dialog';
import { Input } from '../components/ui/Input';
import { PageContainer } from '../components/ui/PageContainer';
import { EmptyState, LoadingState } from '../components/ui/StateViews';
import { Tabs } from '../components/ui/Tabs';

type SettingsTab = 'preferences' | 'security' | 'privacy';

export function SettingsPage() {
  const navigate = useNavigate();
  const { user, profile, loading, updateProfile, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<SettingsTab>('preferences');

  const [language, setLanguage] = useState<StudentProfile['preferredLanguage']>(
    profile?.preferredLanguage ?? 'english',
  );
  const [explanationMode, setExplanationMode] = useState<StudentProfile['explanationMode']>(
    profile?.explanationMode ?? 'full_explanation',
  );
  const [remindersEnabled, setRemindersEnabled] = useState<boolean>(
    profile?.studyPreferences?.remindersEnabled ?? false,
  );
  const [prefSaving, setPrefSaving] = useState(false);
  const [prefMsg, setPrefMsg] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [pwSaving, setPwSaving] = useState(false);
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');

  const [logoutOpen, setLogoutOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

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
          icon={<SettingsIcon className="h-6 w-6" />}
          title="Sign in to manage Account Settings"
          description="Language preferences, password security, session sign-out, and account deletion controls require an authenticated student account."
          actionLabel="Sign in"
          onAction={() => navigate('/login')}
        />
      </PageContainer>
    );
  }

  const handleSavePreferences = async (e: FormEvent) => {
    e.preventDefault();
    setPrefMsg('');
    setPrefSaving(true);
    try {
      await updateProfile({
        preferredLanguage: language,
        explanationMode,
        studyPreferences: {
          ...profile.studyPreferences,
          remindersEnabled,
        },
      });
      setPrefMsg('Preferences saved.');
    } finally {
      setPrefSaving(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwError('');
    setPwSuccess('');
    if (newPassword !== confirmNewPassword) {
      setPwError('New passwords do not match.');
      return;
    }
    setPwSaving(true);
    try {
      await apiRequest('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword, confirmNewPassword }),
      });
      setPwSuccess('Password updated. Please sign in again.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      await logout();
      navigate('/login');
    } catch (err) {
      setPwError(err instanceof ApiClientError ? err.message : 'Unable to update password.');
    } finally {
      setPwSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleteError('');
    setDeleting(true);
    try {
      await apiRequest('/profile/delete-account', {
        method: 'POST',
        body: JSON.stringify({ confirmationText: deleteConfirmText }),
      });
      setDeleteOpen(false);
      await logout();
      navigate('/');
    } catch (err) {
      setDeleteError(
        err instanceof ApiClientError ? err.message : 'Unable to process deletion request.',
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <PageContainer maxWidth="prose">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-[#1B1B24]">Account Settings</h1>
            <p className="mt-1 text-sm text-[#464555]">
              Signed in as <strong>{user.email}</strong>
            </p>
          </div>
          <Button variant="secondary" onClick={() => setLogoutOpen(true)}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out
          </Button>
        </div>

        <Tabs<SettingsTab>
          ariaLabel="Settings sections"
          activeId={activeTab}
          onChange={setActiveTab}
          items={[
            { id: 'preferences', label: 'Preferences' },
            { id: 'security', label: 'Security' },
            { id: 'privacy', label: 'Privacy & Account' },
          ]}
        />

        {activeTab === 'preferences' && (
          <Card variant="elevated" padding="lg">
            <h2 className="text-base font-semibold text-[#1B1B24]">Learning Preferences</h2>
            {prefMsg && (
              <div className="mt-3 flex items-center gap-2 rounded-[10px] bg-[#DCFCE7] px-3.5 py-2 text-sm text-[#14532D]">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{prefMsg}</span>
              </div>
            )}
            <form onSubmit={handleSavePreferences} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="settings-language"
                  className="mb-1.5 block text-sm font-medium text-[#1B1B24]"
                >
                  Preferred explanation language
                </label>
                <select
                  id="settings-language"
                  value={language}
                  onChange={(e) =>
                    setLanguage(e.target.value as StudentProfile['preferredLanguage'])
                  }
                  className="h-10 w-full rounded-[10px] border border-[#C7C4D8] bg-white px-3 text-sm text-[#1B1B24]"
                >
                  <option value="english">English</option>
                  <option value="hindi">Hindi (हिन्दी)</option>
                  <option value="hinglish">Hinglish</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="settings-mode"
                  className="mb-1.5 block text-sm font-medium text-[#1B1B24]"
                >
                  Default Doubt Box mode
                </label>
                <select
                  id="settings-mode"
                  value={explanationMode}
                  onChange={(e) =>
                    setExplanationMode(e.target.value as StudentProfile['explanationMode'])
                  }
                  className="h-10 w-full rounded-[10px] border border-[#C7C4D8] bg-white px-3 text-sm text-[#1B1B24]"
                >
                  <option value="full_explanation">Full Structured Explanation</option>
                  <option value="guided_hint">Guided Hint (Learning-First)</option>
                </select>
              </div>

              <label className="flex items-center gap-2.5 text-sm text-[#1B1B24] cursor-pointer">
                <input
                  type="checkbox"
                  checked={remindersEnabled}
                  onChange={(e) => setRemindersEnabled(e.target.checked)}
                  className="h-4 w-4 rounded border-[#C7C4D8] text-[#3525CD]"
                />
                <span>Opt in to study planner reminders (activated in later phases)</span>
              </label>

              <div className="pt-2">
                <Button type="submit" disabled={prefSaving}>
                  {prefSaving ? 'Saving...' : 'Save Preferences'}
                </Button>
              </div>
            </form>
          </Card>
        )}

        {activeTab === 'security' && (
          <Card variant="elevated" padding="lg">
            <h2 className="text-base font-semibold text-[#1B1B24]">Change Password</h2>
            <p className="mt-1 text-xs text-[#464555]">
              Changing your password invalidates all existing active sessions.
            </p>

            {pwError && (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-[10px] bg-[#FFDAD6]/40 px-3.5 py-2.5 text-sm text-[#93000A]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{pwError}</span>
              </div>
            )}
            {pwSuccess && (
              <div className="mt-3 flex items-center gap-2 rounded-[10px] bg-[#DCFCE7] px-3.5 py-2.5 text-sm text-[#14532D]">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{pwSuccess}</span>
              </div>
            )}

            <form onSubmit={handleChangePassword} className="mt-4 space-y-4">
              <Input
                label="Current password"
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                leadingIcon={<Lock className="h-4 w-4" />}
              />
              <Input
                label="New password"
                type="password"
                required
                placeholder="Min 8 chars, uppercase, lowercase & number"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                leadingIcon={<Lock className="h-4 w-4" />}
              />
              <Input
                label="Confirm new password"
                type="password"
                required
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                leadingIcon={<Lock className="h-4 w-4" />}
              />
              <Button type="submit" disabled={pwSaving}>
                {pwSaving ? 'Updating...' : 'Update Password'}
              </Button>
            </form>
          </Card>
        )}

        {activeTab === 'privacy' && (
          <Card variant="elevated" padding="lg" className="space-y-4">
            <div>
              <h2 className="text-base font-semibold text-[#1B1B24]">Privacy & Data Controls</h2>
              <p className="mt-1 text-sm text-[#464555]">
                Authentication uses secure HttpOnly cookies (no tokens stored in localStorage) and
                CSRF verification on state-changing requests.
              </p>
            </div>
            <div className="rounded-[12px] border border-[#BA1A1A]/30 bg-[#FFDAD6]/20 p-4">
              <h3 className="text-sm font-semibold text-[#93000A]">Delete Account</h3>
              <p className="mt-1 text-xs text-[#464555]">
                Requesting deletion marks your account for removal and signs you out immediately.
              </p>
              <Button
                variant="destructive"
                size="sm"
                className="mt-3"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Request Account Deletion
              </Button>
            </div>
          </Card>
        )}
      </div>

      {/* Logout Confirmation Dialog */}
      <Dialog
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        title="Sign out of Lumen AI?"
        description="You will be signed out of your current session on this browser."
        footer={
          <>
            <Button variant="secondary" onClick={() => setLogoutOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={async () => {
                setLogoutOpen(false);
                await logout();
                navigate('/login');
              }}
            >
              Sign out
            </Button>
          </>
        }
      >
        <p className="text-sm text-[#464555]">
          Your saved profile and study preferences remain safely stored in your account.
        </p>
      </Dialog>

      {/* Account Deletion Confirmation Dialog */}
      <Dialog
        open={deleteOpen}
        onClose={() => {
          setDeleteOpen(false);
          setDeleteConfirmText('');
          setDeleteError('');
        }}
        title="Confirm Account Deletion"
        description="Type DELETE below to confirm you want to request deletion of your Lumen AI account."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={deleteConfirmText !== 'DELETE' || deleting}
              onClick={handleDeleteAccount}
            >
              {deleting ? 'Processing...' : 'Confirm Delete'}
            </Button>
          </>
        }
      >
        {deleteError && (
          <p className="mb-3 text-xs text-[#BA1A1A]">{deleteError}</p>
        )}
        <Input
          label="Type DELETE to confirm"
          value={deleteConfirmText}
          onChange={(e) => setDeleteConfirmText(e.target.value)}
          placeholder="DELETE"
        />
      </Dialog>
    </PageContainer>
  );
}
