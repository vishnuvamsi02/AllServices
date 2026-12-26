'use client';

import React, { useRef, useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X, Check } from 'lucide-react';
import {
  MONTH_SHORT_NAMES,
  formatMonthKeyLabel,
  parseMonthKeyParts,
  toMonthKey,
} from '@/utils/dateFilter';

interface CalendarMonthFilterProps {
  value: string; // 'all' or 'YYYY-MM'
  onChange: (monthKey: string) => void;
  allowAll?: boolean;
  isTelugu?: boolean;
  label?: string;
}

export const CalendarMonthFilter: React.FC<CalendarMonthFilterProps> = ({
  value,
  onChange,
  allowAll = true,
  isTelugu = false,
  label,
}) => {
  const [open, setOpen] = useState(false);
  const [alignRight, setAlignRight] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const initialYear = value !== 'all' ? parseMonthKeyParts(value).year : 2026;
  const [viewYear, setViewYear] = useState<number>(initialYear);

  const selectedParts = value !== 'all' ? parseMonthKeyParts(value) : null;

  const handleToggle = () => {
    if (!open && containerRef.current && typeof window !== 'undefined') {
      const rect = containerRef.current.getBoundingClientRect();
      setAlignRight(rect.left + 288 > window.innerWidth - 16);
    }
    setOpen((prev) => !prev);
  };

  const handleSelectMonth = (monthIndex: number) => {
    onChange(toMonthKey(monthIndex + 1, viewYear));
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative inline-block">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleToggle}
          data-tooltip="Open calendar month picker to filter records"
          className={`btn-cta-glow inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl border text-xs font-extrabold shadow-xs transition-all ${
            value !== 'all'
              ? 'bg-primary text-white border-primary'
              : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200'
          }`}
        >
          <CalendarIcon className={`w-3.5 h-3.5 shrink-0 ${value !== 'all' ? 'text-amber-300' : 'text-primary'}`} />
          <span>{label ? `${label}: ` : ''}{formatMonthKeyLabel(value, isTelugu)}</span>
        </button>

        {allowAll && value !== 'all' && (
          <button
            type="button"
            onClick={() => onChange('all')}
            aria-label="Clear month filter"
            data-tooltip="Reset calendar filter to show all months"
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-rose-100 text-slate-600 hover:text-rose-600 flex items-center justify-center border border-slate-200 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div
            className={`fixed left-1/2 -translate-x-1/2 top-24 sm:top-auto sm:translate-x-0 sm:absolute ${
              alignRight ? 'sm:right-0 sm:left-auto' : 'sm:left-0 sm:right-auto'
            } sm:mt-2 w-[min(18rem,calc(100vw-2rem))] max-w-[calc(100vw-2rem)] bg-white rounded-3xl shadow-2xl border border-slate-200 p-4 z-50 animate-pop-celebrate`}
          >
            {/* Year Switcher Header */}
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
              <button
                type="button"
                onClick={() => setViewYear((y) => y - 1)}
                className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors"
                aria-label="Previous Year"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="text-center">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                  {isTelugu ? 'క్యాలెండర్ నెల ఎంపిక' : 'Select Month'}
                </span>
                <span className="text-sm font-black text-slate-900">{viewYear}</span>
              </div>

              <button
                type="button"
                onClick={() => setViewYear((y) => y + 1)}
                className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors"
                aria-label="Next Year"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* 12-Month Calendar Grid */}
            <div className="grid grid-cols-3 gap-1.5 mb-3">
              {MONTH_SHORT_NAMES.map((mName, idx) => {
                const isSelected =
                  selectedParts?.month === idx + 1 && selectedParts?.year === viewYear;
                return (
                  <button
                    key={mName}
                    type="button"
                    onClick={() => handleSelectMonth(idx)}
                    className={`py-2 px-2 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-1 border ${
                      isSelected
                        ? 'bg-primary text-white border-primary shadow-sm'
                        : 'bg-slate-50 hover:bg-primary/10 text-slate-700 border-slate-200/70'
                    }`}
                  >
                    <span>{mName}</span>
                    {isSelected && <Check className="w-3 h-3 text-amber-300 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {/* Native Month Picker + All Months Action */}
            <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
              <input
                type="month"
                value={value !== 'all' ? value : `${viewYear}-11`}
                onChange={(e) => {
                  if (e.target.value) {
                    onChange(e.target.value);
                    setOpen(false);
                  }
                }}
                aria-label="Native month picker"
                className="flex-1 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-700 focus:outline-none focus:border-primary"
              />

              {allowAll && (
                <button
                  type="button"
                  onClick={() => {
                    onChange('all');
                    setOpen(false);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-black border transition-colors ${
                    value === 'all'
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                  }`}
                >
                  {isTelugu ? 'అన్నీ' : 'All'}
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
