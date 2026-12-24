import type { ReactNode } from 'react';

interface PageContainerProps {
  children: ReactNode;
  maxWidth?: 'default' | 'prose';
  className?: string;
}

export function PageContainer({
  children,
  maxWidth = 'default',
  className = '',
}: PageContainerProps) {
  return (
    <div
      className={`mx-auto w-full px-4 py-6 sm:px-6 lg:px-8 lg:py-8 ${
        maxWidth === 'prose' ? 'max-w-[820px]' : 'max-w-[1200px]'
      } ${className}`}
    >
      {children}
    </div>
  );
}
