'use client';

import React from 'react';
import { Clock, CalendarDays, AlertTriangle } from 'lucide-react';
import type { BusinessDaySchedule } from '@/data/types';
import {
  DEFAULT_WEEKLY_SCHEDULE,
  formatTime12h,
  parseTime12h,
  validateBusinessSchedule,
} from '@/lib/providers/schedule';

interface BusinessHoursPickerProps {
  value: BusinessDaySchedule[];
  onChange: (next: BusinessDaySchedule[]) => void;
}

const HOURS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
const MINUTES = ['00', '15', '30', '45'];

export const BusinessHoursPicker: React.FC<BusinessHoursPickerProps> = ({ value, onChange }) => {
  const schedule = value && value.length === 7 ? value : DEFAULT_WEEKLY_SCHEDULE;
  const validation = validateBusinessSchedule(schedule);

  const firstOpen = schedule.find((d) => !d.closed) || schedule[0];
  const openTime = firstOpen?.openTime || '09:00 AM';
  const closeTime = firstOpen?.closeTime || '06:00 PM';
  const open = parseTime12h(openTime);
  const close = parseTime12h(closeTime);

  const openCount = schedule.filter((d) => !d.closed).length;

  const toggleDay = (day: BusinessDaySchedule['day']) => {
    onChange(
      schedule.map((item) =>
        item.day === day
          ? { ...item, closed: !item.closed, openTime, closeTime }
          : { ...item, openTime, closeTime }
      )
    );
  };

  const applyPreset = (preset: 'mon_sat' | 'all') => {
    onChange(
      schedule.map((item) => ({
        ...item,
        closed: preset === 'mon_sat' ? item.day === 'Sun' : false,
        openTime,
        closeTime,
      }))
    );
  };

  const updateTimes = (nextOpenTime: string, nextCloseTime: string) => {
    onChange(
      schedule.map((item) => ({
        ...item,
        openTime: nextOpenTime,
        closeTime: nextCloseTime,
      }))
    );
  };

  return (
    <div className="space-y-4 p-4 rounded-2xl bg-slate-50/70 border border-slate-200/80">
      {/* Available Days in a Week */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-black text-slate-700 flex items-center gap-1.5">
            <CalendarDays className="w-3.5 h-3.5 text-primary" />
            Available Days in a Week ({openCount}/7 selected)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => applyPreset('mon_sat')}
              className="px-2.5 py-1 rounded-lg bg-white hover:bg-amber-50 text-slate-700 border border-slate-200 text-[11px] font-bold transition-colors"
            >
              Mon–Sat
            </button>
            <button
              type="button"
              onClick={() => applyPreset('all')}
              className="px-2.5 py-1 rounded-lg bg-white hover:bg-amber-50 text-slate-700 border border-slate-200 text-[11px] font-bold transition-colors"
            >
              All 7 Days
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {schedule.map((item) => {
            const active = !item.closed;
            return (
              <button
                key={item.day}
                type="button"
                onClick={() => toggleDay(item.day)}
                aria-pressed={active}
                className={`px-3.5 py-2 rounded-xl text-xs font-black border transition-all ${
                  active
                    ? 'bg-[#0F172A] text-white border-[#0F172A] shadow-xs'
                    : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
                }`}
              >
                {item.day}
              </button>
            );
          })}
        </div>
      </div>

      {/* Unified From / To Timings for Selected Days */}
      <div className="space-y-2 pt-2 border-t border-slate-200/70">
        <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-primary" />
          Business Timings (applies to all selected days)
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Opening Time */}
          <div className="flex items-center gap-1.5 flex-wrap bg-white p-2.5 rounded-xl border border-slate-200">
            <span className="text-[11px] font-black text-slate-500 uppercase tracking-wider w-11 shrink-0">
              From:
            </span>
            <select
              aria-label="Opening hour"
              value={open.hour}
              onChange={(e) =>
                updateTimes(formatTime12h(e.target.value, open.minute, open.period), closeTime)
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
              aria-label="Opening minute"
              value={open.minute}
              onChange={(e) =>
                updateTimes(formatTime12h(open.hour, e.target.value, open.period), closeTime)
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
              aria-label="Opening AM/PM"
              value={open.period}
              onChange={(e) =>
                updateTimes(
                  formatTime12h(open.hour, open.minute, e.target.value as 'AM' | 'PM'),
                  closeTime
                )
              }
              className="px-2 py-1.5 rounded-lg border border-slate-200 bg-amber-50 text-xs font-black text-amber-900"
            >
              <option value="AM">AM</option>
              <option value="PM">PM</option>
            </select>
          </div>

          {/* Closing Time */}
          <div className="flex items-center gap-1.5 flex-wrap bg-white p-2.5 rounded-xl border border-slate-200">
            <span className="text-[11px] font-black text-slate-500 uppercase tracking-wider w-11 shrink-0">
              To:
            </span>
            <select
              aria-label="Closing hour"
              value={close.hour}
              onChange={(e) =>
                updateTimes(openTime, formatTime12h(e.target.value, close.minute, close.period))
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
              aria-label="Closing minute"
              value={close.minute}
              onChange={(e) =>
                updateTimes(openTime, formatTime12h(close.hour, e.target.value, close.period))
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
              aria-label="Closing AM/PM"
              value={close.period}
              onChange={(e) =>
                updateTimes(
                  openTime,
                  formatTime12h(close.hour, close.minute, e.target.value as 'AM' | 'PM')
                )
              }
              className="px-2 py-1.5 rounded-lg border border-slate-200 bg-amber-50 text-xs font-black text-amber-900"
            >
              <option value="AM">AM</option>
              <option value="PM">PM</option>
            </select>
          </div>
        </div>
      </div>

      {!validation.valid && (
        <p className="text-xs font-bold text-rose-600 flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>{validation.error}</span>
        </p>
      )}
    </div>
  );
};
