'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface CustomSelectOption {
  value: string;
  label: string;
  sublabel?: string;
}

interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: CustomSelectOption[];
  placeholder?: string;
  ariaLabel?: string;
  icon?: React.ReactNode;
  className?: string;
  buttonClassName?: string;
  menuClassName?: string;
  disabled?: boolean;
  compact?: boolean;
  variant?: 'light' | 'dark';
}

export const CustomSelect: React.FC<CustomSelectProps> = ({
  value,
  onChange,
  options,
  placeholder = 'Select an option',
  ariaLabel,
  icon,
  className = '',
  buttonClassName = '',
  menuClassName = '',
  disabled = false,
  compact = false,
  variant = 'light',
}) => {
  const isDark = variant === 'dark';
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-2 rounded-xl border text-left transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
          compact ? 'px-2.5 py-2 text-xs font-bold' : 'px-3.5 py-2.5 text-sm font-semibold'
        } ${
          isDark
            ? open
              ? 'bg-slate-900/95 border-amber-400/70 ring-2 ring-amber-400/20 text-white shadow-md'
              : 'bg-white/10 hover:bg-white/15 border-white/20 text-white'
            : open
            ? 'bg-white border-primary ring-2 ring-primary/15 shadow-xs text-slate-900'
            : 'bg-white border-slate-200 hover:border-slate-300 text-slate-900'
        } ${buttonClassName}`}
      >
        <span className="flex items-center gap-2 min-w-0 flex-1">
          {icon && (
            <span className={`shrink-0 flex items-center ${isDark ? 'text-amber-300' : 'text-slate-400'}`}>
              {icon}
            </span>
          )}
          <span
            className={`truncate ${
              isDark
                ? selectedOption
                  ? 'text-white'
                  : 'text-white/60'
                : selectedOption
                ? 'text-slate-900'
                : 'text-slate-400'
            }`}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
            open
              ? isDark
                ? 'rotate-180 text-amber-300'
                : 'rotate-180 text-primary'
              : isDark
              ? 'text-white/70'
              : 'text-slate-400'
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className={`absolute left-0 right-0 mt-1.5 z-50 min-w-[160px] rounded-2xl border shadow-2xl p-1.5 max-h-60 overflow-y-auto animate-in fade-in zoom-in-95 duration-150 ${
            isDark
              ? 'bg-[#0F172A] border-white/15'
              : 'bg-white border-slate-200'
          } ${menuClassName}`}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left transition-colors ${
                  compact ? 'text-xs' : 'text-sm'
                } ${
                  isDark
                    ? isSelected
                      ? 'bg-amber-400/20 text-amber-200 font-bold'
                      : 'text-slate-200 hover:bg-white/10 font-semibold'
                    : isSelected
                    ? 'bg-[#0F172A] text-white font-bold'
                    : 'text-slate-700 hover:bg-slate-100 font-semibold'
                }`}
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{opt.label}</span>
                  {opt.sublabel && (
                    <span
                      className={`block text-[11px] truncate ${
                        isSelected
                          ? isDark
                            ? 'text-amber-200/80'
                            : 'text-slate-300'
                          : isDark
                          ? 'text-slate-400'
                          : 'text-slate-400'
                      }`}
                    >
                      {opt.sublabel}
                    </span>
                  )}
                </span>
                {isSelected && <Check className="w-3.5 h-3.5 text-amber-300 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
