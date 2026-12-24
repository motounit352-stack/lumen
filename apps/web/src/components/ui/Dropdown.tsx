import { useEffect, useRef, useState, type ReactNode } from 'react';

export interface DropdownOption {
  id: string;
  label: string;
  icon?: ReactNode;
  onSelect: () => void;
}

interface DropdownProps {
  trigger: ReactNode;
  options: DropdownOption[];
  align?: 'left' | 'right';
  ariaLabel: string;
}

export function Dropdown({ trigger, options, align = 'right', ariaLabel }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative inline-block">
      <div
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={ariaLabel}
      >
        {trigger}
      </div>
      {open && (
        <div
          role="menu"
          className={`absolute z-40 mt-2 min-w-52 rounded-[12px] border border-[#C7C4D8] bg-white p-1.5 shadow-[0_12px_28px_rgba(27,27,36,0.10)] ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {options.map((option) => (
            <button
              key={option.id}
              role="menuitem"
              type="button"
              onClick={() => {
                option.onSelect();
                setOpen(false);
              }}
              className="flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2 text-left text-sm text-[#1B1B24] transition-colors hover:bg-[#F3F2FA] cursor-pointer"
            >
              {option.icon && (
                <span className="text-[#464555]" aria-hidden="true">
                  {option.icon}
                </span>
              )}
              <span>{option.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
