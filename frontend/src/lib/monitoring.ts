import type { ConstraintRule, Holiday, LeaveEntry, RuleSeverity, TeamMember } from "../types/leave";
import { addDays, eachDay } from "./dates";
import { countPhrase, groupNoun, scopeMembers } from "./rules";
import { isWorkingDay } from "./workdays";

export interface Violation {
  ruleId: string;
  ruleName: string;
  severity: RuleSeverity;
  start: string;
  end: string;
  /** Worst day in the stretch, e.g. "60% of the team away". */
  peakText: string;
}

/**
 * Finds stretches where leave that already exists (approved or pending) breaks an absence limit.
 * Only working days count, and a stretch continues across weekends and holidays.
 */
export function findViolations(
  rules: ConstraintRule[],
  team: TeamMember[],
  leaves: LeaveEntry[],
  holidays: Holiday[],
  from: string,
  days: number,
): Violation[] {
  const active = leaves.filter((l) => l.status !== "rejected");
  const dates = eachDay(from, addDays(from, days - 1));
  const result: Violation[] = [];

  for (const rule of rules) {
    if (!rule.active || rule.kind !== "absence-limit") continue;

    const group = scopeMembers(rule.scope, team);
    if (group.length === 0) continue;
    const names = new Set(group.map((m) => m.name));
    const isPercent = rule.limit.unit === "percent";

    let run: { start: string; end: string; peak: number } | null = null;
    const close = () => {
      if (!run) return;
      const who = isPercent ? `${run.peak}% of ${groupNoun(rule.scope)}` : countPhrase(rule.scope, run.peak);
      result.push({
        ruleId: rule.id,
        ruleName: rule.name,
        severity: rule.severity,
        start: run.start,
        end: run.end,
        peakText: `${who} away`,
      });
      run = null;
    };

    for (const day of dates) {
      if (!isWorkingDay(day, holidays)) continue;
      if (rule.window && (day < rule.window.start || day > rule.window.end)) {
        close();
        continue;
      }

      const away = new Set(
        active.filter((l) => names.has(l.employee) && l.start <= day && day <= l.end).map((l) => l.employee),
      ).size;
      const value = isPercent ? Math.round((away / group.length) * 100) : away;

      if (value > rule.limit.value) {
        run = run
          ? { start: run.start, end: day, peak: Math.max(run.peak, value) }
          : { start: day, end: day, peak: value };
      } else {
        close();
      }
    }
    close();
  }

  return result.sort((a, b) => a.start.localeCompare(b.start));
}
