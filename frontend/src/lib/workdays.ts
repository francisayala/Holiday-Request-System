import type { Holiday } from "../types/leave";
import { eachDay, isWeekend } from "./dates";

export function isWorkingDay(iso: string, holidays: Holiday[]): boolean {
  return !isWeekend(iso) && !holidays.some((h) => h.date === iso);
}

/** Weekdays in the range that are not public holidays. */
export function countWorkingDays(start: string, end: string, holidays: Holiday[]): number {
  return eachDay(start, end).filter((day) => isWorkingDay(day, holidays)).length;
}
