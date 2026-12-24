import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'soft' | 'ghost' | 'destructive';
type ButtonSize = 'sm' | 'md' | 'icon';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#3525CD] text-white hover:bg-[#4F46E5] border border-transparent shadow-xs active:scale-[0.98]',
  secondary:
    'bg-white text-[#1B1B24] border border-[#C7C4D8] hover:bg-[#F3F2FA] shadow-xs active:scale-[0.98]',
  soft: 'bg-[#EEF2FF] text-[#3525CD] border border-transparent hover:bg-[#E3E0F4] active:scale-[0.98]',
  ghost:
    'bg-transparent text-[#464555] border border-transparent hover:bg-[#F3F2FA] hover:text-[#1B1B24]',
  destructive:
    'bg-[#BA1A1A] text-white border border-transparent hover:bg-[#93000A] active:scale-[0.98]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-xs rounded-[8px]',
  md: 'h-10 px-4 text-sm rounded-[10px]',
  icon: 'h-10 w-10 p-0 rounded-[10px]',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
