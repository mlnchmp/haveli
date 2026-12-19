/**
 * Table-request rules shared by the site and the worker (`worker/`), so both accept
 * the same dates, times and party sizes. Plain TypeScript: no Angular imports, the
 * worker bundles this file. All times are Bucharest time.
 */

/** Largest party the form takes; bigger groups are asked to call. */
export const MAX_GUESTS = 12;

/** Earliest and latest seating, in minutes after midnight (we close at 23:00). */
export const FIRST_SEATING = 12 * 60;
export const LAST_SEATING = 21 * 60 + 30;
/** Minutes between seatings in the time list. */
export const SEATING_STEP = 30;

/** A same-day request must be at least this far ahead, in minutes. */
export const LEAD_MINUTES = 60;
/** How far ahead a table can be requested, in days. */
export const MAX_DAYS_AHEAD = 90;

/** Day of the week we're closed (0 = Sunday … 6 = Saturday). */
export const CLOSED_DAY = 1; // Monday

/** Field length limits, checked in the form and again on the server. */
export const RESERVE_LIMITS = {
  name: 80,
  phone: 24,
  email: 254,
  notes: 500,
} as const;

/** "19:30" for 1170. */
export const formatTime = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

/** Every seating time, "12:00" to "21:30". */
export const SEATINGS: readonly string[] = Array.from(
  { length: (LAST_SEATING - FIRST_SEATING) / SEATING_STEP + 1 },
  (_, i) => formatTime(FIRST_SEATING + i * SEATING_STEP),
);

/** Today's date ("2026-12-19") and the minutes after midnight, in Bucharest. */
export function bucharestNow(now = new Date()): { date: string; minutes: number } {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Bucharest',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: 'numeric',
      minute: 'numeric',
      hourCycle: 'h23',
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  return {
    date: `${parts['year']}-${parts['month']}-${parts['day']}`,
    minutes: Number(parts['hour']) * 60 + Number(parts['minute']),
  };
}

/** A "YYYY-MM-DD" string as a UTC-noon Date, or null if it isn't a real date. */
export function parseDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return null;
  }
  const [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(y, m - 1, d, 12));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d
    ? date
    : null;
}

/** "2026-12-19" plus `days`. */
export function addDays(value: string, days: number): string {
  const date = parseDate(value)!;
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** We're open on this date's weekday. */
export const isOpenDay = (value: string) => parseDate(value)?.getUTCDay() !== CLOSED_DAY;

/** The seatings still bookable on a date: all of them, or later ones today. */
export function seatingsOn(date: string, now = new Date()): string[] {
  const today = bucharestNow(now);
  if (date !== today.date) {
    return [...SEATINGS];
  }
  return SEATINGS.filter((time) => toMinutes(time) >= today.minutes + LEAD_MINUTES);
}

const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

/** Why a date and time can't be requested, or null if they can. */
export type SlotProblem = 'date' | 'closed' | 'time';

export function checkSlot(date: string, time: string, now = new Date()): SlotProblem | null {
  const today = bucharestNow(now).date;
  if (!parseDate(date) || date < today || date > addDays(today, MAX_DAYS_AHEAD)) {
    return 'date';
  }
  if (!isOpenDay(date)) {
    return 'closed';
  }
  return seatingsOn(date, now).includes(time) ? null : 'time';
}
