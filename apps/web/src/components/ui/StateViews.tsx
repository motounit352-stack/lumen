import type { ReactNode } from 'react';
import { AlertCircle, RotateCw } from 'lucide-react';
import { Button } from './Button';
import { Card } from './Card';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <Card variant="elevated" padding="lg" className="flex flex-col items-center text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF2FF] text-[#3525CD]">
        {icon}
      </div>
      <h3 className="mt-4 text-base font-semibold text-[#1B1B24]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[#464555]">{description}</p>
      {actionLabel && onAction && (
        <Button className="mt-5" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </Card>
  );
}

export function LoadingState({ rows = 3 }: { rows?: number }) {
  return (
    <Card variant="elevated" padding="lg" aria-busy="true" aria-label="Loading content">
      <div className="space-y-3 animate-pulse">
        <div className="h-5 w-1/3 rounded-md bg-[#DDD9E8]" />
        {Array.from({ length: rows }).map((_, index) => (
          <div key={index} className="h-12 w-full rounded-[10px] bg-[#ECEAF5]" />
        ))}
      </div>
    </Card>
  );
}

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Unable to load this section',
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <Card
      variant="elevated"
      padding="md"
      role="alert"
      className="border-[#BA1A1A]/30 bg-[#FFDAD6]/20"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#BA1A1A]" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-[#93000A]">{title}</p>
            <p className="mt-0.5 text-sm text-[#464555]">{message}</p>
          </div>
        </div>
        {onRetry && (
          <Button variant="secondary" size="sm" onClick={onRetry}>
            <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </Button>
        )}
      </div>
    </Card>
  );
}
