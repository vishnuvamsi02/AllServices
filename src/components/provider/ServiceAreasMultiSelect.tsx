'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, MapPin, Search, X, Check } from 'lucide-react';
import { MOCK_VILLAGES } from '@/data/mockData';

interface ServiceAreasMultiSelectProps {
  selected: string[];
  onChange: (next: string[]) => void;
}

const ADDITIONAL_AREAS = [
  'Mangalagiri',
  'Guntur',
  'Vijayawada',
  'Tadepalli',
  'Tenali',
  'Narasapur',
  'Bhimavaram',
  'Palakollu',
  'Tanuku',
  'Eluru',
];

export const ServiceAreasMultiSelect: React.FC<ServiceAreasMultiSelectProps> = ({
  selected,
  onChange,
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  const allAreas = Array.from(
    new Set([
      ...MOCK_VILLAGES.map((v) => v.name),
      ...ADDITIONAL_AREAS,
      ...selected,
    ])
  );

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const toggleArea = (area: string) => {
    if (selected.includes(area)) {
      onChange(selected.filter((a) => a !== area));
    } else {
      onChange([...selected, area]);
    }
  };

  const filteredAreas = allAreas.filter((a) => a.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div ref={containerRef} className="relative space-y-2">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-primary/60 flex items-center justify-between gap-2 text-left transition-colors"
      >
        <div className="flex items-center gap-2 min-w-0">
          <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="text-sm font-semibold text-slate-800 truncate">
            {selected.length > 0
              ? `${selected.length} service area${selected.length > 1 ? 's' : ''} selected`
              : 'Select service areas covered...'}
          </span>
        </div>
        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {selected.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selected.map((area) => (
            <span
              key={area}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold"
            >
              <span>{area}</span>
              <button
                type="button"
                onClick={() => toggleArea(area)}
                className="p-0.5 rounded-full hover:bg-emerald-200/70 text-emerald-700"
                aria-label={`Remove ${area}`}
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      {open && (
        <div className="absolute left-0 right-0 z-40 mt-1 rounded-2xl bg-white border border-amber-200 shadow-2xl overflow-hidden">
          <div className="p-2.5 border-b border-slate-100 bg-slate-50/80 flex items-center gap-2">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search towns, villages, or mandals..."
              className="w-full text-xs sm:text-sm font-semibold text-slate-900 bg-transparent outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-slate-400 hover:text-slate-700"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="max-h-56 overflow-y-auto p-1.5 space-y-1">
            {filteredAreas.map((area) => {
              const isSelected = selected.includes(area);
              return (
                <button
                  key={area}
                  type="button"
                  onClick={() => toggleArea(area)}
                  className={`w-full px-3 py-2 rounded-xl text-left text-xs sm:text-sm font-bold flex items-center justify-between transition-colors ${
                    isSelected
                      ? 'bg-emerald-50 text-emerald-900'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>{area}</span>
                  {isSelected && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
                </button>
              );
            })}
            {filteredAreas.length === 0 && (
              <p className="py-4 text-center text-xs font-semibold text-slate-400">
                No matching locations found.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
