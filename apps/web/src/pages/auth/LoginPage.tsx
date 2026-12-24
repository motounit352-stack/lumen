import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Lock, Mail, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ApiClientError } from '../../lib/api';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const session = await login(email, password);
      if (session.profile && !session.profile.onboardingCompleted) {
        navigate('/onboarding');
      } else {
        navigate('/student-profile');
      }
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else {
        setError('Unable to sign in right now. Please try again.');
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
          <div>
            <p className="font-heading text-lg font-semibold text-[#1B1B24]">Lumen AI</p>
            <p className="text-xs text-[#464555]">Your AI-Powered Learning Companion</p>
          </div>
        </Link>

        <Card variant="elevated" padding="lg">
          <h1 className="text-xl font-semibold text-[#1B1B24]">Sign in to Lumen AI</h1>
          <p className="mt-1 text-sm text-[#464555]">
            Continue your connected study workspace.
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

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <Input
              label="Email address"
              type="email"
              required
              autoComplete="email"
              placeholder="aarav@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              leadingIcon={<Mail className="h-4 w-4" />}
            />

            <div>
              <Input
                label="Password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                leadingIcon={<Lock className="h-4 w-4" />}
              />
              <div className="mt-1.5 flex justify-end">
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-[#3525CD] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
            </div>

            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-[#464555]">
            New to Lumen AI?{' '}
            <Link to="/signup" className="font-medium text-[#3525CD] hover:underline">
              Create a student account
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
