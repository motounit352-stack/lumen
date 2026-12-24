import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'elevated' | 'recessed' | 'interactive';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const VARIANT_CLASSES = {
  elevated: 'bg-white border border-[#C7C4D8]/80 shadow-[0_1px_2px_rgba(27,27,36,0.04)]',
  recessed: 'bg-[#F3F2FA] border border-[#E4E1EE]',
  interactive:
    'bg-white border border-[#C7C4D8]/80 shadow-[0_1px_2px_rgba(27,27,36,0.04)] transition-all duration-150 hover:border-[#4F46E5]/60 hover:shadow-[0_4px_12px_rgba(27,27,36,0.06)]',
};

const PADDING_CLASSES = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
};

export function Card({
  variant = 'elevated',
  padding = 'md',
  className = '',
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-[16px] ${VARIANT_CLASSES[variant]} ${PADDING_CLASSES[padding]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
