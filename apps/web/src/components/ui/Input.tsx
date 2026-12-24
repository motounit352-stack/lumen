import type { InputHTMLAttributes, ReactNode } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  leadingIcon?: ReactNode;
  error?: string;
}

export function Input({
  label,
  leadingIcon,
  error,
  id,
  className = '',
  ...props
}: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-[#1B1B24]">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {leadingIcon && (
          <span className="pointer-events-none absolute left-3 text-[#777587]" aria-hidden="true">
            {leadingIcon}
          </span>
        )}
        <input
          id={inputId}
          aria-invalid={Boolean(error)}
          className={`h-10 w-full rounded-[10px] border bg-white text-sm text-[#1B1B24] placeholder:text-[#6E6C7E] transition-colors ${
            leadingIcon ? 'pl-9 pr-3.5' : 'px-3.5'
          } ${
            error
              ? 'border-[#BA1A1A] focus:border-[#BA1A1A]'
              : 'border-[#C7C4D8] focus:border-[#3525CD]'
          } ${className}`}
          {...props}
        />
      </div>
      {error && <p className="mt-1 text-xs text-[#BA1A1A]">{error}</p>}
    </div>
  );
}
