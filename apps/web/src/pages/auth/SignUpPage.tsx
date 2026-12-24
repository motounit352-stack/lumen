import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Lock, Mail, Sparkles, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ApiClientError } from '../../lib/api';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';

export function SignUpPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptConsent, setAcceptConsent] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!acceptConsent) {
      setError('Please accept the Terms of Service and Privacy Notice to continue.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        fullName,
        email,
        password,
        confirmPassword,
        acceptTermsAndPrivacy: true,
      });
      navigate('/onboarding');
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else {
        setError('Unable to create account right now. Please try again.');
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
          <h1 className="text-xl font-semibold text-[#1B1B24]">Create your student account</h1>
          <p className="mt-1 text-sm text-[#464555]">
            Minimal data required—set up your subjects and language in the next step.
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
              label="Full name"
              type="text"
              required
              autoComplete="name"
              placeholder="Aarav Sharma"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              leadingIcon={<User className="h-4 w-4" />}
            />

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

            <Input
              label="Password"
              type="password"
              required
              autoComplete="new-password"
              placeholder="Min 8 chars, uppercase, lowercase & number"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leadingIcon={<Lock className="h-4 w-4" />}
            />

            <Input
              label="Confirm password"
              type="password"
              required
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              leadingIcon={<Lock className="h-4 w-4" />}
            />

            <label className="flex items-start gap-2.5 text-xs text-[#464555] cursor-pointer">
              <input
                type="checkbox"
                checked={acceptConsent}
                onChange={(e) => setAcceptConsent(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-[#C7C4D8] text-[#3525CD]"
              />
              <span>
                I accept the Lumen AI Terms of Service and Privacy Notice. I understand Lumen AI
                collects minimal study data and is not a replacement for teachers or official exams.
              </span>
            </label>

            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? 'Creating account...' : 'Create account'}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-[#464555]">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-[#3525CD] hover:underline">
              Sign in
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
