'use client';

import React from 'react';
import { Clock, Copy, AlertTriangle } from 'lucide-react';
import type { BusinessDaySchedule } from '@/data/types';
import { formatTime12h, parseTime12h, validateBusinessSchedule } from '@/lib/providers/schedule';

interface BusinessHoursPickerProps {
  value: BusinessDaySchedule[];
  onChange: (next: BusinessDaySchedule[]) => void;
}

const HOURS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
const MINUTES = ['00', '15', '30', '45'];

export const BusinessHoursPicker: React.FC<BusinessHoursPickerProps> = ({ value, onChange }) => {
  const validation = validateBusinessSchedule(value);

  const updateDay = (idx: number, patch: Partial<BusinessDaySchedule>) => {
    const next = value.map((item, i) => (i === idx ? { ...item, ...patch } : item));
    onChange(next);
  };

  const applyMondayToWeekdays = () => {
    const mon = value.find((d) => d.day === 'Mon') || value[0];
    if (!mon) return;
    onChange(
      value.map((d) =>
        d.day === 'Sun' ? d : { ...d, closed: false, openTime: mon.openTime, closeTime: mon.closeTime }
      )
    );
  };

  const applyMondayToAll = () => {
    const mon = value.find((d) => d.day === 'Mon') || value[0];
    if (!mon) return;
    onChange(value.map((d) => ({ ...d, closed: false, openTime: mon.openTime, closeTime: mon.closeTime })));
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-primary" />
          Configure opening &amp; closing hours per day (supports overnight shifts)
        </span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={applyMondayToWeekdays}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 text-[11px] font-bold transition-colors"
          >
            <Copy className="w-3 h-3" /> Apply Mon to Mon–Sat
          </button>
          <button
            type="button"
            onClick={applyMondayToAll}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-[11px] font-bold transition-colors"
          >
            <Copy className="w-3 h-3" /> Apply to All Days
          </button>
        </div>
      </div>

      <div className="space-y-2.5">
        {value.map((dayItem, idx) => {
          const open = parseTime12h(dayItem.openTime);
          const close = parseTime12h(dayItem.closeTime);
          return (
            <div
              key={dayItem.day}
              className={`p-3 rounded-2xl border transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3 ${
                dayItem.closed
                  ? 'bg-slate-50 border-slate-200/80 opacity-80'
                  : 'bg-white border-amber-200/75 shadow-2xs'
              }`}
            >
              <div className="flex items-center justify-between md:w-32 shrink-0 gap-2">
                <span className="text-xs sm:text-sm font-black text-slate-900">{dayItem.day}</span>
                <button
                  type="button"
                  onClick={() => updateDay(idx, { closed: !dayItem.closed })}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-black border transition-colors ${
                    dayItem.closed
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  }`}
                >
                  {dayItem.closed ? 'Closed' : 'Open'}
                </button>
              </div>

              {dayItem.closed ? (
                <p className="text-xs font-semibold text-slate-400 italic">Marked as Closed</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
                  {/* Opening Time */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[11px] font-bold text-slate-500 w-12 shrink-0">From:</span>
                    <select
                      aria-label={`${dayItem.day} opening hour`}
                      value={open.hour}
                      onChange={(e) =>
                        updateDay(idx, { openTime: formatTime12h(e.target.value, open.minute, open.period) })
                      }
                      className="px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-900"
                    >
                      {HOURS.map((h) => (
                        <option key={h} value={h}>
                          {h}
                        </option>
                      ))}
                    </select>
                    <span className="font-bold text-slate-400">:</span>
                    <select
                      aria-label={`${dayItem.day} opening minute`}
                      value={open.minute}
                      onChange={(e) =>
                        updateDay(idx, { openTime: formatTime12h(open.hour, e.target.value, open.period) })
                      }
                      className="px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-900"
                    >
                      {MINUTES.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label={`${dayItem.day} opening AM/PM`}
                      value={open.period}
                      onChange={(e) =>
                        updateDay(idx, {
                          openTime: formatTime12h(open.hour, open.minute, e.target.value as 'AM' | 'PM'),
                        })
                      }
                      className="px-2 py-1.5 rounded-lg border border-slate-200 bg-amber-50 text-xs font-black text-amber-900"
                    >
                      <option value="AM">AM</option>
                      <option value="PM">PM</option>
                    </select>
                  </div>

                  {/* Closing Time */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[11px] font-bold text-slate-500 w-12 shrink-0">To:</span>
                    <select
                      aria-label={`${dayItem.day} closing hour`}
                      value={close.hour}
                      onChange={(e) =>
                        updateDay(idx, { closeTime: formatTime12h(e.target.value, close.minute, close.period) })
                      }
                      className="px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-900"
                    >
                      {HOURS.map((h) => (
                        <option key={h} value={h}>
                          {h}
                        </option>
                      ))}
                    </select>
                    <span className="font-bold text-slate-400">:</span>
                    <select
                      aria-label={`${dayItem.day} closing minute`}
                      value={close.minute}
                      onChange={(e) =>
                        updateDay(idx, { closeTime: formatTime12h(close.hour, e.target.value, close.period) })
                      }
                      className="px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-900"
                    >
                      {MINUTES.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label={`${dayItem.day} closing AM/PM`}
                      value={close.period}
                      onChange={(e) =>
                        updateDay(idx, {
                          closeTime: formatTime12h(close.hour, close.minute, e.target.value as 'AM' | 'PM'),
                        })
                      }
                      className="px-2 py-1.5 rounded-lg border border-slate-200 bg-amber-50 text-xs font-black text-amber-900"
                    >
                      <option value="AM">AM</option>
                      <option value="PM">PM</option>
                    </select>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!validation.valid && (
        <p className="text-xs font-bold text-rose-600 flex items-center gap-1.5 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>{validation.error}</span>
        </p>
      )}
    </div>
  );
};
