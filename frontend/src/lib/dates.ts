export function toISO(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function parseISO(iso: string): Date {
  return new Date(`${iso}T00:00:00`);
}

function fmt(iso: string, withYear: boolean): string {
  const opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" };
  if (withYear) opts.year = "numeric";
  return parseISO(iso).toLocaleDateString("en-US", opts);
}

export function formatRange(start: string, end: string): string {
  return start === end ? fmt(start, true) : `${fmt(start, false)} – ${fmt(end, true)}`;
}

export function formatShortDate(iso: string): string {
  return fmt(iso, true);
}

export interface DayCell {
  date: string;
  day: number;
  inMonth: boolean;
}

/** Month grid starting on Monday. Returns 5 or 6 full weeks. */
export function buildMonthGrid(year: number, month: number): DayCell[] {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7; // Monday = 0
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const weeks = Math.ceil((offset + daysInMonth) / 7);

  return Array.from({ length: weeks * 7 }, (_, i) => {
    const d = new Date(year, month, 1 - offset + i);
    return { date: toISO(d), day: d.getDate(), inMonth: d.getMonth() === month };
  });
}

export function addDays(iso: string, n: number): string {
  const d = parseISO(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
}

export function isWeekend(iso: string): boolean {
  const weekday = parseISO(iso).getDay();
  return weekday === 0 || weekday === 6;
}

/** Every date from start to end, both included. */
export function eachDay(start: string, end: string): string[] {
  const days: string[] = [];
  let cursor = start;
  while (cursor <= end) {
    days.push(cursor);
    cursor = addDays(cursor, 1);
  }
  return days;
}

/** Time since `start`, e.g. "3 years, 2 months". */
export function tenure(start: string, today: string): string {
  const from = parseISO(start);
  const to = parseISO(today);
  let months = (to.getFullYear() - from.getFullYear()) * 12 + (to.getMonth() - from.getMonth());
  if (to.getDate() < from.getDate()) months--;
  if (months < 1) return "Less than a month";

  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts: string[] = [];
  if (years > 0) parts.push(`${years} ${years === 1 ? "year" : "years"}`);
  if (rest > 0) parts.push(`${rest} ${rest === 1 ? "month" : "months"}`);
  return parts.join(", ");
}
