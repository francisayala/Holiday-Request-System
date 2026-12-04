import type { Holiday, LeaveEntry, RestrictedPeriod, TeamMember } from "../types/leave";
import { addDays, eachDay, formatRange, formatShortDate } from "./dates";
import { countWorkingDays, isWorkingDay } from "./workdays";

export type CheckStatus = "passed" | "warning" | "blocked";

export interface Check {
  id: string;
  label: string;
  status: CheckStatus;
  detail: string;
}

export interface Evaluation {
  workingDays: number;
  checks: Check[];
  /** A hard rule fails: the request cannot be submitted. */
  blocked: boolean;
  /** A soft rule fails: the request can be submitted but the manager must review it. */
  flagged: boolean;
  /** Teammates away during at least one working day of the request. */
  overlapping: LeaveEntry[];
}

export interface EvaluationContext {
  employee: TeamMember;
  team: TeamMember[];
  leaves: LeaveEntry[];
  holidays: Holiday[];
  restrictedPeriods: RestrictedPeriod[];
  maxAbsencePercent: number;
  availableDays: number;
}

export interface DateRange {
  start: string;
  end: string;
}

export function evaluateRequest(range: DateRange, ctx: EvaluationContext): Evaluation {
  const { start, end } = range;
  const workingDays = countWorkingDays(start, end, ctx.holidays);
  const checks: Check[] = [];

  // Teammates whose leave overlaps at least one working day of this request.
  const others = ctx.leaves.filter((l) => l.employee !== ctx.employee.name && l.status !== "rejected");
  const overlapping = others.filter((l) => {
    const from = l.start > start ? l.start : start;
    const to = l.end < end ? l.end : end;
    return from <= to && countWorkingDays(from, to, ctx.holidays) > 0;
  });

  if (workingDays === 0) {
    checks.push({
      id: "working-days",
      label: "Working days",
      status: "blocked",
      detail: "The selected dates are weekends or holidays. Pick at least one working day.",
    });
  }

  // 1. Balance (hard rule)
  const enough = workingDays <= ctx.availableDays;
  checks.push({
    id: "balance",
    label: "Leave balance",
    status: enough ? "passed" : "blocked",
    detail: enough
      ? `Uses ${workingDays} of your ${ctx.availableDays} available days.`
      : `You need ${workingDays} days but only have ${ctx.availableDays} available.`,
  });

  // 2. Restricted dates (hard rule)
  const restricted = ctx.restrictedPeriods.find((p) => p.start <= end && p.end >= start);
  checks.push({
    id: "restricted",
    label: "Restricted dates",
    status: restricted ? "blocked" : "passed",
    detail: restricted
      ? `${restricted.name} (${formatRange(restricted.start, restricted.end)}) is closed for leave.`
      : "No restricted dates in this period.",
  });

  // 3. Team availability (soft rule: the manager can override)
  let peak = 0;
  let peakDate = start;
  for (const day of eachDay(start, end)) {
    if (!isWorkingDay(day, ctx.holidays)) continue;
    const away =
      new Set(others.filter((l) => l.start <= day && day <= l.end).map((l) => l.employee)).size + 1;
    const percent = Math.round((away / ctx.team.length) * 100);
    if (percent > peak) {
      peak = percent;
      peakDate = day;
    }
  }
  const exceeded = peak > ctx.maxAbsencePercent;
  checks.push({
    id: "availability",
    label: "Team availability",
    status: exceeded ? "warning" : "passed",
    detail: exceeded
      ? `On ${formatShortDate(peakDate)}, ${peak}% of the team would be away. The limit is ${ctx.maxAbsencePercent}%.`
      : `Team absence peaks at ${peak}%. The limit is ${ctx.maxAbsencePercent}%.`,
  });

  // 4. Position coverage (soft rule)
  const sameRole = overlapping.filter(
    (l) => ctx.team.find((m) => m.name === l.employee)?.role === ctx.employee.role,
  );
  const names = [...new Set(sameRole.map((l) => l.employee))].join(", ");
  checks.push({
    id: "coverage",
    label: "Position coverage",
    status: sameRole.length > 0 ? "warning" : "passed",
    detail:
      sameRole.length > 0
        ? `${names} (${ctx.employee.role}) is also away. Only one ${ctx.employee.role} can be absent at a time.`
        : `No other ${ctx.employee.role} is away in this period.`,
  });

  return {
    workingDays,
    checks,
    blocked: checks.some((c) => c.status === "blocked"),
    flagged: checks.some((c) => c.status === "warning"),
    overlapping,
  };
}

/** Next periods with the same number of working days that pass every check. */
export function suggestAlternatives(
  range: DateRange,
  ctx: EvaluationContext,
  today: string,
  limit = 2,
  horizonDays = 60,
): DateRange[] {
  const needed = countWorkingDays(range.start, range.end, ctx.holidays);
  if (needed === 0) return [];

  const results: DateRange[] = [];
  const horizon = addDays(range.start, horizonDays);
  let cursor = addDays(range.start, 1);

  while (results.length < limit && cursor <= horizon) {
    if (cursor < today || !isWorkingDay(cursor, ctx.holidays)) {
      cursor = addDays(cursor, 1);
      continue;
    }

    let end = cursor;
    let counted = 1;
    while (counted < needed) {
      end = addDays(end, 1);
      if (isWorkingDay(end, ctx.holidays)) counted++;
    }

    const evaluation = evaluateRequest({ start: cursor, end }, ctx);
    if (!evaluation.blocked && !evaluation.flagged) {
      results.push({ start: cursor, end });
      cursor = addDays(end, 1);
    } else {
      cursor = addDays(cursor, 1);
    }
  }

  return results;
}
