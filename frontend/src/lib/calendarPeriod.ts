import { addDays, eachDay, parseISO, toISO } from "./dates";

export type CalendarView = "week" | "month";

/** Monday of the week that contains `iso`. */
export function startOfWeek(iso: string): string {
  const offset = (parseISO(iso).getDay() + 6) % 7;
  return addDays(iso, -offset);
}

/** Every date shown for the period that contains `anchor`. */
export function periodDays(view: CalendarView, anchor: string): string[] {
  if (view === "week") {
    const first = startOfWeek(anchor);
    return eachDay(first, addDays(first, 6));
  }
  const d = parseISO(anchor);
  const first = toISO(new Date(d.getFullYear(), d.getMonth(), 1));
  const last = toISO(new Date(d.getFullYear(), d.getMonth() + 1, 0));
  return eachDay(first, last);
}

export function shiftAnchor(view: CalendarView, anchor: string, delta: number): string {
  if (view === "week") return addDays(anchor, 7 * delta);
  const d = parseISO(anchor);
  return toISO(new Date(d.getFullYear(), d.getMonth() + delta, 1));
}
