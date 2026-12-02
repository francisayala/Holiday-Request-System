import type { Balance, Holiday, LeaveEntry, LeaveType } from "../types/leave";
import { countWorkingDays } from "./workdays";

export interface BalanceSummary {
  total: number;
  remaining: number;
  pending: number;
  available: number;
}

/** Pending requests reserve days, so `available` = remaining minus what is waiting for approval. */
export function summarizeBalance(
  type: LeaveType,
  balances: Record<LeaveType, Balance>,
  leaves: LeaveEntry[],
  employee: string,
  holidays: Holiday[],
): BalanceSummary {
  const base = balances[type];
  const pending = leaves
    .filter((l) => l.employee === employee && l.type === type && l.status === "pending")
    .reduce((sum, l) => sum + countWorkingDays(l.start, l.end, holidays), 0);

  return {
    total: base.total,
    remaining: base.remaining,
    pending,
    available: Math.max(base.remaining - pending, 0),
  };
}
