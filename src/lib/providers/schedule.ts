import type { BusinessDaySchedule } from '@/data/types';

export const WEEK_DAYS: BusinessDaySchedule['day'][] = [
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
  'Sun',
];

export const DEFAULT_WEEKLY_SCHEDULE: BusinessDaySchedule[] = WEEK_DAYS.map((day) => ({
  day,
  closed: day === 'Sun',
  openTime: '09:00 AM',
  closeTime: '06:00 PM',
}));

export function parseTime12h(timeStr: string): { hour: string; minute: string; period: 'AM' | 'PM' } {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec((timeStr || '').trim());
  if (!match) {
    return { hour: '09', minute: '00', period: 'AM' };
  }
  return {
    hour: match[1].padStart(2, '0'),
    minute: match[2],
    period: match[3].toUpperCase() === 'PM' ? 'PM' : 'AM',
  };
}

export function formatTime12h(hour: string, minute: string, period: 'AM' | 'PM'): string {
  return `${hour.padStart(2, '0')}:${minute.padStart(2, '0')} ${period}`;
}

export function toMinutes24h(timeStr: string): number {
  const { hour, minute, period } = parseTime12h(timeStr);
  let h = Number(hour) % 12;
  if (period === 'PM') h += 12;
  return h * 60 + Number(minute);
}

/**
 * Validates that at least one day is open and open/close times are not identical.
 * Supports overnight shifts (e.g., 08:00 PM -> 06:00 AM).
 */
export function validateBusinessSchedule(schedule: BusinessDaySchedule[]): {
  valid: boolean;
  error?: string;
} {
  if (!Array.isArray(schedule) || schedule.length === 0) {
    return { valid: false, error: 'Please configure your weekly business hours.' };
  }
  const openDays = schedule.filter((d) => !d.closed);
  if (openDays.length === 0) {
    return { valid: false, error: 'At least one working day must be open.' };
  }
  for (const d of openDays) {
    if (toMinutes24h(d.openTime) === toMinutes24h(d.closeTime)) {
      return { valid: false, error: `${d.day}: Opening and closing time cannot be the same.` };
    }
  }
  return { valid: true };
}

export function summarizeSchedule(schedule: BusinessDaySchedule[]): {
  workingDays: string[];
  workingHours: string;
} {
  const openDays = schedule.filter((d) => !d.closed);
  if (openDays.length === 0) {
    return { workingDays: [], workingHours: 'Closed' };
  }
  const first = openDays[0];
  const allSame = openDays.every((d) => d.openTime === first.openTime && d.closeTime === first.closeTime);
  const workingDays = openDays.map((d) => d.day);
  const workingHours = allSame
    ? `${first.openTime} - ${first.closeTime} (${workingDays.join(', ')})`
    : `${first.openTime} - ${first.closeTime} (Varies by day)`;
  return { workingDays, workingHours };
}
