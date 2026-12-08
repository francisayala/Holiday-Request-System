import type {
  AbsenceLimitRule,
  BlockedDatesRule,
  ConstraintRule,
  Holiday,
  LeaveEntry,
  TeamMember,
} from "../types/leave";
import { addDays, eachDay, formatRange, formatShortDate } from "./dates";
import { countPhrase, groupNoun, limitText, scopeMembers } from "./rules";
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
  rules: ConstraintRule[];
  availableDays: number;
}

export interface DateRange {
  start: string;
  end: string;
}

function checkBlockedDates(rule: BlockedDatesRule, range: DateRange): Check {
  const overlaps = rule.start <= range.end && rule.end >= range.start;
  const dates = formatRange(rule.start, rule.end);
  if (!overlaps) {
    return { id: rule.id, label: rule.name, status: "passed", detail: "No overlap with these dates." };
  }
  return {
    id: rule.id,
    label: rule.name,
    status: rule.severity,
    detail:
      rule.severity === "blocked"
        ? `${dates} is closed for leave.`
        : `${dates} needs manager approval.`,
  };
}

/** Returns null when the rule does not concern this employee. */
function checkAbsenceLimit(
  rule: AbsenceLimitRule,
  range: DateRange,
  ctx: EvaluationContext,
  others: LeaveEntry[],
): Check | null {
  const group = scopeMembers(rule.scope, ctx.team);
  if (!group.some((m) => m.name === ctx.employee.name)) return null;

  const names = new Set(group.map((m) => m.name));
  const groupLeaves = others.filter((l) => names.has(l.employee));
  const isPercent = rule.limit.unit === "percent";

  let peak = 0;
  let peakDate = range.start;
  let considered = 0;

  for (const day of eachDay(range.start, range.end)) {
    if (!isWorkingDay(day, ctx.holidays)) continue;
    if (rule.window && (day < rule.window.start || day > rule.window.end)) continue;
    considered++;

    // Teammates already away that day, plus the person asking.
    const away = new Set(groupLeaves.filter((l) => l.start <= day && day <= l.end).map((l) => l.employee)).size + 1;
    const value = isPercent ? Math.round((away / group.length) * 100) : away;
    if (value > peak) {
      peak = value;
      peakDate = day;
    }
  }

  if (considered === 0) {
    return { id: rule.id, label: rule.name, status: "passed", detail: "This rule is not active on these dates." };
  }

  const peakText = isPercent ? `${peak}%` : String(peak);
  if (peak > rule.limit.value) {
    const who = isPercent ? `${peak}% of ${groupNoun(rule.scope)}` : countPhrase(rule.scope, peak);
    return {
      id: rule.id,
      label: rule.name,
      status: rule.severity,
      detail: `On ${formatShortDate(peakDate)}, ${who} would be away. The limit is ${limitText(rule)}.`,
    };
  }
  return {
    id: rule.id,
    label: rule.name,
    status: "passed",
    detail: `Absence peaks at ${peakText}. The limit is ${limitText(rule)}.`,
  };
}

export function evaluateRequest(range: DateRange, ctx: EvaluationContext): Evaluation {
  const { start, end } = range;
  const workingDays = countWorkingDays(start, end, ctx.holidays);
  const checks: Check[] = [];

  const teamNames = new Set(ctx.team.map((m) => m.name));
  const others = ctx.leaves.filter(
    (l) => teamNames.has(l.employee) && l.employee !== ctx.employee.name && l.status !== "rejected",
  );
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

  // Balance is always a hard rule.
  const enough = workingDays <= ctx.availableDays;
  checks.push({
    id: "balance",
    label: "Leave balance",
    status: enough ? "passed" : "blocked",
    detail: enough
      ? `Uses ${workingDays} of your ${ctx.availableDays} available days.`
      : `You need ${workingDays} days but only have ${ctx.availableDays} available.`,
  });

  // Everything else comes from the rules HR configured.
  for (const rule of ctx.rules) {
    if (!rule.active) continue;
    const check =
      rule.kind === "blocked-dates" ? checkBlockedDates(rule, range) : checkAbsenceLimit(rule, range, ctx, others);
    if (check) checks.push(check);
  }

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
