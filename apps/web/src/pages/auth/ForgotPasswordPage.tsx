import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Mail, Sparkles } from 'lucide-react';
import { ApiClientError, apiRequest } from '../../lib/api';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submittedMessage, setSubmittedMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setSubmittedMessage('');
    setSubmitting(true);

    try {
      await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setSubmittedMessage(
        'If an account with that email exists, password reset instructions have been prepared.',
      );
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else {
        setError('Unable to process request right now.');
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
          <h1 className="text-xl font-semibold text-[#1B1B24]">Reset your password</h1>
          <p className="mt-1 text-sm text-[#464555]">
            Enter your account email and we will prepare reset instructions.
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

          {submittedMessage && (
            <div
              role="status"
              className="mt-4 flex items-start gap-2.5 rounded-[10px] border border-[#15803D]/30 bg-[#DCFCE7] px-3.5 py-2.5 text-sm text-[#14532D]"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{submittedMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <Input
              label="Email address"
              type="email"
              required
              placeholder="aarav@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              leadingIcon={<Mail className="h-4 w-4" />}
            />

            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? 'Sending...' : 'Request reset link'}
            </Button>
          </form>

          <div className="mt-5 flex items-center justify-between text-xs text-[#464555]">
            <Link to="/login" className="font-medium text-[#3525CD] hover:underline">
              Back to Sign in
            </Link>
            <Link to="/reset-password" className="font-medium text-[#3525CD] hover:underline">
              Have a reset token?
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
