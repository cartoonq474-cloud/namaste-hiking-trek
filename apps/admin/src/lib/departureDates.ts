export const DEPARTURE_MONTH_ABBRS = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
] as const;

export const DEPARTURE_MONTH_SHORT = [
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
] as const;

export const DEPARTURE_STATUS_PRESETS = [
  'AVAILABLE',
  'GUARANTEED',
  'LIMITED',
  'FILLING FAST',
  'SOLD OUT',
] as const;

export type DepartureStatusTone = 'available' | 'guaranteed' | 'limited' | 'soldout';

export interface DepartureItem {
  startDate: string;
  endDate: string;
  spotsLeft: string;
  status: string;
  price: string;
}

export interface ParsedDepartureDate {
  dayNum: string;
  dayValue: number;
  monthAbbr: string;
  monthIndex: number;
  year: string;
  iso: string | null;
  dateObj: Date | null;
}

function findMonthIndexFromToken(token: string): number {
  const clean = token.trim().toLowerCase();
  if (!clean) return -1;
  return DEPARTURE_MONTH_ABBRS.findIndex((m) => clean.startsWith(m.toLowerCase()));
}

function parseSingleDate(raw: string, fallbackYear?: number): ParsedDepartureDate {
  const text = (raw || '').trim();
  const explicitYearMatch = text.match(/\b(20\d{2})\b/);
  const explicitYear = explicitYearMatch ? explicitYearMatch[1] : '';

  const isoMatch = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoMatch) {
    const y = Number(isoMatch[1]);
    const mIdx = Number(isoMatch[2]) - 1;
    const d = Number(isoMatch[3]);
    if (mIdx >= 0 && mIdx < 12 && d >= 1 && d <= 31) {
      return {
        dayNum: String(d).padStart(2, '0'),
        dayValue: d,
        monthAbbr: DEPARTURE_MONTH_ABBRS[mIdx],
        monthIndex: mIdx,
        year: String(y),
        iso: `${y}-${String(mIdx + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
        dateObj: new Date(y, mIdx, d),
      };
    }
  }

  const monthFirst = text.match(/\b([A-Za-z]{3,9})\s+(\d{1,2})\b/);
  if (monthFirst) {
    const mIdx = findMonthIndexFromToken(monthFirst[1]);
    const d = Number(monthFirst[2]);
    if (mIdx >= 0 && d >= 1 && d <= 31) {
      const yNum = explicitYear ? Number(explicitYear) : (fallbackYear ?? new Date().getFullYear());
      const yStr = explicitYear || (fallbackYear ? String(fallbackYear) : '');
      return {
        dayNum: String(d).padStart(2, '0'),
        dayValue: d,
        monthAbbr: DEPARTURE_MONTH_ABBRS[mIdx],
        monthIndex: mIdx,
        year: yStr,
        iso: `${yNum}-${String(mIdx + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
        dateObj: new Date(yNum, mIdx, d),
      };
    }
  }

  const dayFirst = text.match(/\b(\d{1,2})\s+([A-Za-z]{3,9})\b/);
  if (dayFirst) {
    const d = Number(dayFirst[1]);
    const mIdx = findMonthIndexFromToken(dayFirst[2]);
    if (mIdx >= 0 && d >= 1 && d <= 31) {
      const yNum = explicitYear ? Number(explicitYear) : (fallbackYear ?? new Date().getFullYear());
      const yStr = explicitYear || (fallbackYear ? String(fallbackYear) : '');
      return {
        dayNum: String(d).padStart(2, '0'),
        dayValue: d,
        monthAbbr: DEPARTURE_MONTH_ABBRS[mIdx],
        monthIndex: mIdx,
        year: yStr,
        iso: `${yNum}-${String(mIdx + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
        dateObj: new Date(yNum, mIdx, d),
      };
    }
  }

  return {
    dayNum: '--',
    dayValue: 99,
    monthAbbr: 'TBD',
    monthIndex: 99,
    year: explicitYear || (fallbackYear ? String(fallbackYear) : ''),
    iso: null,
    dateObj: null,
  };
}

export function parseDepartureDateParts(startDate: string, endDate?: string): ParsedDepartureDate {
  const startRaw = (startDate || '').trim();
  const endRaw = (endDate || '').trim();
  const startHasYear = /\b20\d{2}\b/.test(startRaw);
  const endYearMatch = endRaw.match(/\b(20\d{2})\b/);
  const fallbackYear = endYearMatch ? Number(endYearMatch[1]) : undefined;

  let start = parseSingleDate(startRaw, fallbackYear);
  const end = parseSingleDate(endRaw, start.year ? Number(start.year) : fallbackYear);

  if (
    !startHasYear &&
    start.dateObj &&
    end.dateObj &&
    start.year &&
    end.year &&
    start.year === end.year &&
    start.monthIndex > end.monthIndex
  ) {
    const adjustedYear = Number(end.year) - 1;
    start = {
      ...start,
      year: String(adjustedYear),
      iso: `${adjustedYear}-${String(start.monthIndex + 1).padStart(2, '0')}-${String(start.dayValue).padStart(2, '0')}`,
      dateObj: new Date(adjustedYear, start.monthIndex, start.dayValue),
    };
  }

  return start;
}

export function formatShortMonthDay(d: Date): string {
  return `${DEPARTURE_MONTH_SHORT[d.getMonth()]} ${d.getDate()}`;
}

export function computeEndDateFromStart(start: Date, durationDays: number): string {
  const days = Math.max(1, Number(durationDays) || 1);
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + days - 1);
  return `${formatShortMonthDay(end)}, ${end.getFullYear()}`;
}

export function formatDepartureRange(startDate: string, endDate: string, durationDays: number): string {
  const startParsed = parseDepartureDateParts(startDate, endDate);
  const endParsed = parseSingleDate(endDate, startParsed.year ? Number(startParsed.year) : undefined);

  let label = '';
  if (startParsed.dateObj && endParsed.dateObj) {
    const sYear = startParsed.year || String(startParsed.dateObj.getFullYear());
    const eYear = endParsed.year || String(endParsed.dateObj.getFullYear());
    label =
      sYear === eYear
        ? `${formatShortMonthDay(startParsed.dateObj)} – ${formatShortMonthDay(endParsed.dateObj)}, ${eYear}`
        : `${formatShortMonthDay(startParsed.dateObj)}, ${sYear} – ${formatShortMonthDay(endParsed.dateObj)}, ${eYear}`;
  } else {
    label = `${startDate.trim() || 'Start'} – ${endDate.trim() || 'End'}`;
  }

  const days = Math.max(1, Number(durationDays) || 1);
  return `${label} (${days} ${days === 1 ? 'Day' : 'Days'})`;
}

export function getDepartureStatusTone(status?: string): DepartureStatusTone {
  const s = (status || '').trim().toUpperCase();
  if (!s) return 'available';
  if (s.includes('SOLD') || s.includes('FULL') || s.includes('CLOSED')) return 'soldout';
  if (s.includes('LIMIT') || s.includes('FAST') || s.includes('FEW') || s.includes('LAST')) return 'limited';
  if (s.includes('GUARANTEED')) return 'guaranteed';
  return 'available';
}

export function formatPackageDefaultPrice(priceAmount: string | number, currency = 'USD'): string {
  const num = Number(priceAmount);
  if (!Number.isFinite(num) || num <= 0) return '';
  const formatted = num.toLocaleString('en-US', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return currency === 'USD' ? `$${formatted}` : `${currency} ${formatted}`;
}

export function parseIsoDateInput(iso: string): Date | null {
  const match = iso.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]) - 1;
  const d = Number(match[3]);
  if (m < 0 || m > 11 || d < 1 || d > 31) return null;
  return new Date(y, m, d);
}

export function sortDeparturesChronologically(items: DepartureItem[]): DepartureItem[] {
  return items
    .map((dep, idx) => ({ dep, idx, parsed: parseDepartureDateParts(dep.startDate, dep.endDate) }))
    .sort((a, b) => {
      const yA = a.parsed.year ? Number(a.parsed.year) : 9999;
      const yB = b.parsed.year ? Number(b.parsed.year) : 9999;
      if (yA !== yB) return yA - yB;
      if (a.parsed.monthIndex !== b.parsed.monthIndex) return a.parsed.monthIndex - b.parsed.monthIndex;
      if (a.parsed.dayValue !== b.parsed.dayValue) return a.parsed.dayValue - b.parsed.dayValue;
      return a.idx - b.idx;
    })
    .map((entry) => entry.dep);
}

export type ScheduleCadence = 'weekly' | 'biweekly' | 'twice_monthly' | 'monthly';

export function generateRecurringDepartures(params: {
  startIso: string;
  count: number;
  cadence: ScheduleCadence;
  durationDays: number;
  status: string;
  spotsLeft: string;
  price: string;
}): DepartureItem[] {
  const start = parseIsoDateInput(params.startIso);
  if (!start) return [];
  const count = Math.max(1, Math.min(60, Math.floor(params.count) || 1));
  const results: DepartureItem[] = [];

  let cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate());

  for (let i = 0; i < count; i += 1) {
    let dt: Date;
    if (i === 0) {
      dt = new Date(cursor.getTime());
    } else if (params.cadence === 'weekly') {
      cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + 7);
      dt = new Date(cursor.getTime());
    } else if (params.cadence === 'biweekly') {
      cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + 14);
      dt = new Date(cursor.getTime());
    } else if (params.cadence === 'twice_monthly') {
      if (cursor.getDate() < 15) {
        cursor = new Date(cursor.getFullYear(), cursor.getMonth(), 15);
      } else {
        cursor = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1);
      }
      dt = new Date(cursor.getTime());
    } else {
      const targetYear = start.getFullYear();
      const targetMonth = start.getMonth() + i;
      const maxDay = new Date(targetYear, targetMonth + 1, 0).getDate();
      dt = new Date(targetYear, targetMonth, Math.min(start.getDate(), maxDay));
    }

    results.push({
      startDate: formatShortMonthDay(dt),
      endDate: computeEndDateFromStart(dt, params.durationDays),
      status: params.status.trim() || 'AVAILABLE',
      spotsLeft: params.spotsLeft.trim() || 'Available',
      price: params.price.trim(),
    });
  }

  return results;
}

export type MonthlySchedulePattern =
  | 'weekly_4_4_11_18_25'
  | 'weekly_4_1_8_15_22'
  | 'twice_monthly'
  | 'monthly_1';

export const MONTHLY_PATTERN_DAYS: Record<MonthlySchedulePattern, number[]> = {
  weekly_4_4_11_18_25: [4, 11, 18, 25],
  weekly_4_1_8_15_22: [1, 8, 15, 22],
  twice_monthly: [1, 15],
  monthly_1: [1],
};

export function generateMonthlyScheduleDepartures(params: {
  startYear: number;
  startMonthIndex: number;
  months: number;
  pattern: MonthlySchedulePattern;
  durationDays: number;
  status: string;
  spotsLeft: string;
  price: string;
  maxCount?: number;
}): DepartureItem[] {
  const maxCount = Math.max(1, Math.min(60, params.maxCount ?? 60));
  const totalMonths = Math.max(1, Math.min(15, Math.floor(params.months) || 12));
  const daysOfMonth = MONTHLY_PATTERN_DAYS[params.pattern] || [4, 11, 18, 25];
  const results: DepartureItem[] = [];

  for (let offset = 0; offset < totalMonths; offset += 1) {
    const monthDate = new Date(params.startYear, params.startMonthIndex + offset, 1);
    const y = monthDate.getFullYear();
    const m = monthDate.getMonth();
    const lastDay = new Date(y, m + 1, 0).getDate();

    for (const d of daysOfMonth) {
      if (results.length >= maxCount) return results;
      const clampedDay = Math.min(d, lastDay);
      const start = new Date(y, m, clampedDay);
      results.push({
        startDate: formatShortMonthDay(start),
        endDate: computeEndDateFromStart(start, params.durationDays),
        status: params.status.trim() || 'AVAILABLE',
        spotsLeft: params.spotsLeft.trim() || 'Available',
        price: params.price.trim(),
      });
    }
  }

  return results;
}
