import type { Balance, Holiday, LeaveEntry, LeaveType, RestrictedPeriod, TeamMember } from "../types/leave";
import { summarizeBalance } from "./balances";
import { evaluateRequest } from "./requestChecks";
import type { Evaluation } from "./requestChecks";

export interface ReviewEnvironment {
  team: TeamMember[];
  holidays: Holiday[];
  restrictedPeriods: RestrictedPeriod[];
  maxAbsencePercent: number;
  balances: Record<string, Record<LeaveType, Balance>>;
}

export interface Review {
  evaluation: Evaluation;
  /** Days the employee can still use, not counting this request. */
  availableDays: number;
}

/**
 * Evaluates a request against the rules as they stand right now. The manager's decision always
 * re-runs this, so two managers cannot approve overlapping requests on stale data.
 */
export function reviewRequest(
  request: LeaveEntry,
  leaves: LeaveEntry[],
  env: ReviewEnvironment,
): Review | null {
  const employee = env.team.find((m) => m.name === request.employee);
  const balances = env.balances[request.employee];
  if (!employee || !balances) return null;

  const others = leaves.filter((l) => l.id !== request.id);
  const availableDays = summarizeBalance(request.type, balances, others, request.employee, env.holidays).available;

  const evaluation = evaluateRequest(
    { start: request.start, end: request.end },
    {
      employee,
      team: env.team,
      leaves: others,
      holidays: env.holidays,
      restrictedPeriods: env.restrictedPeriods,
      maxAbsencePercent: env.maxAbsencePercent,
      availableDays,
    },
  );

  return { evaluation, availableDays };
}
