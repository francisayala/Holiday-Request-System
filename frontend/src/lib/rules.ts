import type { AbsenceLimitRule, ConstraintRule, RuleScope, TeamMember } from "../types/leave";
import { formatRange } from "./dates";

/** People a rule counts: everyone, one department, or one position. */
export function scopeMembers(scope: RuleScope, team: TeamMember[]): TeamMember[] {
  switch (scope.kind) {
    case "company":
      return team;
    case "department":
      return team.filter((m) => m.department === scope.value);
    case "position":
      return team.filter((m) => m.role === scope.value);
  }
}

export function scopeLabel(scope: RuleScope): string {
  switch (scope.kind) {
    case "company":
      return "Company-wide";
    case "department":
      return `Department: ${scope.value}`;
    case "position":
      return `Position: ${scope.value}`;
  }
}

/** How the group reads in a sentence, e.g. "60% of Developers would be away". */
export function groupNoun(scope: RuleScope): string {
  switch (scope.kind) {
    case "company":
      return "the team";
    case "department":
      return `${scope.value}`;
    case "position":
      return `${scope.value}s`;
  }
}

export function countPhrase(scope: RuleScope, n: number): string {
  switch (scope.kind) {
    case "company":
      return `${n} ${n === 1 ? "person" : "people"}`;
    case "department":
      return `${n} ${n === 1 ? "person" : "people"} from ${scope.value}`;
    case "position":
      return `${n} ${scope.value}${n === 1 ? "" : "s"}`;
  }
}

export function limitText(rule: AbsenceLimitRule): string {
  return rule.limit.unit === "percent" ? `${rule.limit.value}%` : String(rule.limit.value);
}

export function describeRule(rule: ConstraintRule): string {
  if (rule.kind === "blocked-dates") {
    const dates = formatRange(rule.start, rule.end);
    return rule.severity === "blocked" ? `Closed for leave: ${dates}` : `Manager approval needed: ${dates}`;
  }
  const base =
    rule.limit.unit === "percent"
      ? `At most ${rule.limit.value}% away at once`
      : `At most ${rule.limit.value} away at once`;
  return rule.window ? `${base}, ${formatRange(rule.window.start, rule.window.end)}` : base;
}

/** The strictest company-wide percentage limit. It drives the red highlights in calendars and dashboards. */
export function companyLimitPercent(rules: ConstraintRule[]): number {
  const limits = rules.flatMap((r) =>
    r.active &&
    r.kind === "absence-limit" &&
    r.scope.kind === "company" &&
    r.limit.unit === "percent" &&
    !r.window
      ? [r.limit.value]
      : [],
  );
  return limits.length > 0 ? Math.min(...limits) : 100;
}
