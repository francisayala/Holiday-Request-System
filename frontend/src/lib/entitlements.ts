import type { LeavePolicy } from "../types/directory";
import type { Balance, LeaveType } from "../types/leave";

type Used = Record<LeaveType, number>;

const NO_USE: Used = { vacation: 0, pto: 0, unpaid: 0 };

/**
 * Balance of one employee: the yearly total comes from the policy of their position, and what
 * they already used is subtracted. Change the position or the policy and the balance follows.
 * A position without a policy gets 0 days.
 */
export function buildBalances(
  role: string,
  name: string,
  policies: LeavePolicy[],
  used: Record<string, Used>,
): Record<LeaveType, Balance> {
  const policy = policies.find((p) => p.position === role);
  const spent = used[name] ?? NO_USE;
  const make = (type: LeaveType): Balance => {
    const total = policy ? policy[type] : 0;
    return { total, remaining: Math.max(total - spent[type], 0) };
  };
  return { vacation: make("vacation"), pto: make("pto"), unpaid: make("unpaid") };
}
