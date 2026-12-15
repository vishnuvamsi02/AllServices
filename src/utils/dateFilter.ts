const SHORT_MONTHS: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12,
};

export const MONTH_FULL_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const MONTH_SHORT_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/**
 * Extracts 'YYYY-MM' from human-readable booking/claim dates such as:
 * 'Nov 1, 2026 at 9:00 AM', 'Oct 14, 2026', 'Today', 'Tomorrow', 'Just now'.
 */
export function extractMonthKeyFromDateString(dateStr?: string): string | null {
  if (!dateStr) return null;
  const trimmed = dateStr.trim();

  // Match "Nov 1, 2026..." or "November 1, 2026..."
  const match = trimmed.match(/([A-Za-z]+)\s+\d{1,2},?\s+(\d{4})/);
  if (match) {
    const mKey = match[1].slice(0, 3).toLowerCase();
    const monthNum = SHORT_MONTHS[mKey];
    const yearNum = parseInt(match[2], 10);
    if (monthNum && yearNum) {
      return `${yearNum}-${String(monthNum).padStart(2, '0')}`;
    }
  }

  // Relative labels ('Today', 'Tomorrow', 'Just now', etc.) -> default calendar month (current date)
  if (/today|tomorrow|just now|day after|weekend/i.test(trimmed)) {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }

  const parsed = Date.parse(trimmed);
  if (!Number.isNaN(parsed)) {
    const d = new Date(parsed);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }

  return null;
}

export function toMonthKey(month: number, year: number): string {
  return `${year}-${String(month).padStart(2, '0')}`;
}

export function parseMonthKeyParts(monthKey: string): { month: number; year: number } {
  const [y, m] = monthKey.split('-').map((v) => parseInt(v, 10));
  return {
    year: y || 2026,
    month: m || 11,
  };
}

export function matchesCalendarMonth(
  selectedMonthKey: string,
  options: {
    month?: number;
    year?: number;
    dateStrings?: (string | undefined)[];
  }
): boolean {
  if (!selectedMonthKey || selectedMonthKey === 'all') return true;

  if (options.month && options.year) {
    return toMonthKey(options.month, options.year) === selectedMonthKey;
  }

  if (options.dateStrings) {
    for (const str of options.dateStrings) {
      const extracted = extractMonthKeyFromDateString(str);
      if (extracted) {
        return extracted === selectedMonthKey;
      }
    }
  }

  return false;
}

export function formatMonthKeyLabel(monthKey: string, isTelugu = false): string {
  if (!monthKey || monthKey === 'all') {
    return isTelugu ? 'అన్ని నెలలు' : 'All Months';
  }
  const { month, year } = parseMonthKeyParts(monthKey);
  const name = MONTH_FULL_NAMES[month - 1] || 'Month';
  return `${name} ${year}`;
}
