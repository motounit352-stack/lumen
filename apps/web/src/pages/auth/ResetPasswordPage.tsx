import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, KeyRound, Lock, Sparkles } from 'lucide-react';
import { ApiClientError, apiRequest } from '../../lib/api';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const [token, setToken] = useState(searchParams.get('token') ?? '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, password, confirmPassword }),
      });
      setSuccess(true);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else {
        setError('Unable to reset password.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F8FC] flex flex-col justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-md">
        <Link to="/" className="mb-6 flex items-center justify-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-linear-to-br from-[#3525CD] to-[#712AE2] text-white shadow-xs">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="font-heading text-lg font-semibold text-[#1B1B24]">Lumen AI</p>
        </Link>

        <Card variant="elevated" padding="lg">
          <h1 className="text-xl font-semibold text-[#1B1B24]">Choose a new password</h1>
          <p className="mt-1 text-sm text-[#464555]">
            Enter your reset token and set a strong new password.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-[10px] border border-[#BA1A1A]/30 bg-[#FFDAD6]/40 px-3.5 py-2.5 text-sm text-[#93000A]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {success ? (
            <div className="mt-5 space-y-4">
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-[10px] border border-[#15803D]/30 bg-[#DCFCE7] px-3.5 py-3 text-sm text-[#14532D]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Your password has been updated. All older sessions were signed out.</span>
              </div>
              <Link to="/login" className="block">
                <Button className="w-full">Continue to Sign in</Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <Input
                label="Reset token"
                type="text"
                required
                placeholder="Paste your reset token"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                leadingIcon={<KeyRound className="h-4 w-4" />}
              />

              <Input
                label="New password"
                type="password"
                required
                placeholder="Min 8 chars, uppercase, lowercase & number"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                leadingIcon={<Lock className="h-4 w-4" />}
              />

              <Input
                label="Confirm new password"
                type="password"
                required
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                leadingIcon={<Lock className="h-4 w-4" />}
              />

              <Button type="submit" disabled={submitting} className="w-full">
                {submitting ? 'Updating...' : 'Reset password'}
              </Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
