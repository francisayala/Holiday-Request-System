import type { Balance, Holiday, LeaveEntry, LeaveType } from "../types/leave";
import { countWorkingDays } from "./workdays";

export interface BalanceSummary {
  total: number;
  remaining: number;
  pending: number;
  available: number;
}

const days = (leaves: LeaveEntry[], holidays: Holiday[]) =>
  leaves.reduce((sum, l) => sum + countWorkingDays(l.start, l.end, holidays), 0);

/**
 * `balances[type].remaining` is the starting point and already excludes leave approved before
 * this session. Leave approved during the session (it carries a `decision`) is deducted here, and
 * pending requests reserve days. The backend will compute this from a ledger instead.
 */
export function summarizeBalance(
  type: LeaveType,
  balances: Record<LeaveType, Balance>,
  leaves: LeaveEntry[],
  employee: string,
  holidays: Holiday[],
): BalanceSummary {
  const base = balances[type];
  const mine = leaves.filter((l) => l.employee === employee && l.type === type);

  const approvedNow = days(
    mine.filter((l) => l.status === "approved" && l.decision !== undefined),
    holidays,
  );
  const pending = days(
    mine.filter((l) => l.status === "pending"),
    holidays,
  );
  const remaining = Math.max(base.remaining - approvedNow, 0);

  return {
    total: base.total,
    remaining,
    pending,
    available: Math.max(remaining - pending, 0),
  };
}
