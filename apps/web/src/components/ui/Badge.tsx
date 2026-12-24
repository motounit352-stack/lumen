import type { ReactNode } from 'react';

export type BadgeTone = 'neutral' | 'primary' | 'ai' | 'success' | 'warning' | 'error';

interface BadgeProps {
  tone?: BadgeTone;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-[#ECEAF5] text-[#464555]',
  primary: 'bg-[#EEF2FF] text-[#1E1B4B]',
  ai: 'bg-[#F3E8FF] text-[#3B0764]',
  success: 'bg-[#DCFCE7] text-[#14532D]',
  warning: 'bg-[#FEF3C7] text-[#78350F]',
  error: 'bg-[#FFDAD6] text-[#93000A]',
};

export function Badge({ tone = 'neutral', icon, children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium leading-4 whitespace-nowrap ${TONE_CLASSES[tone]} ${className}`}
    >
      {icon && (
        <span className="inline-flex shrink-0" aria-hidden="true">
          {icon}
        </span>
      )}
      {children}
    </span>
  );
}
