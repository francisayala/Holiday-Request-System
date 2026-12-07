export type LeaveType = "vacation" | "pto" | "unpaid";
export type RequestStatus = "pending" | "approved" | "rejected";

export type DecisionOutcome = "approved" | "rejected";

export interface Decision {
  by: string;
  note: string;
  /** Approved even though a team limit was exceeded. */
  override: boolean;
}

export interface LeaveEntry {
  id: string;
  employee: string;
  type: LeaveType;
  start: string; // YYYY-MM-DD
  end: string; // YYYY-MM-DD (inclusive)
  status: RequestStatus;
  note?: string;
  decision?: Decision;
}

export interface Holiday {
  date: string; // YYYY-MM-DD
  name: string;
}

/** "warning": a manager can override it with a reason. "blocked": it can never be overridden. */
export type RuleSeverity = "warning" | "blocked";

export type RuleScope =
  | { kind: "company" }
  | { kind: "department"; value: string }
  | { kind: "position"; value: string };

/** Limits how many people of a group can be away at the same time. */
export interface AbsenceLimitRule {
  id: string;
  kind: "absence-limit";
  name: string;
  active: boolean;
  scope: RuleScope;
  limit: { unit: "percent" | "count"; value: number };
  /** When set, the rule only applies on these dates. */
  window?: { start: string; end: string };
  severity: RuleSeverity;
}

/** Closes a period for leave ("blocked") or requires manager approval ("warning"). */
export interface BlockedDatesRule {
  id: string;
  kind: "blocked-dates";
  name: string;
  active: boolean;
  start: string;
  end: string;
  severity: RuleSeverity;
}

export type ConstraintRule = AbsenceLimitRule | BlockedDatesRule;

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
export type NewRule = DistributiveOmit<ConstraintRule, "id">;

export interface TeamMember {
  name: string;
  role: string;
  department: string;
}

export interface Balance {
  remaining: number;
  total: number;
}
