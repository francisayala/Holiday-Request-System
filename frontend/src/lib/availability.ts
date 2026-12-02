import type { LeaveEntry, TeamMember } from "../types/leave";
import { toISO } from "./dates";

/** Highest share of the team (0-100) away on a single day within the next `days` days. */
export function peakAbsencePercent(
  entries: LeaveEntry[],
  teamSize: number,
  from: Date,
  days: number,
): number {
  if (teamSize === 0) return 0;
  const active = entries.filter((e) => e.status !== "rejected");
  let peak = 0;

  for (let i = 0; i < days; i++) {
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i);
    const iso = toISO(d);
    const away = new Set(
      active
        .filter((e) => e.start <= iso && iso <= e.end)
        .map((e) => e.employee),
    ).size;
    peak = Math.max(peak, away);
  }

  return Math.round((peak / teamSize) * 100);
}

export interface AwayEntry {
  member: TeamMember;
  leave: LeaveEntry;
}

/** Members who are on leave (approved or pending) on a given date. */
export function awayOn(
  date: string,
  members: TeamMember[],
  leaves: LeaveEntry[],
): AwayEntry[] {
  const result: AwayEntry[] = [];
  for (const member of members) {
    const leave = leaves.find(
      (l) =>
        l.employee === member.name &&
        l.status !== "rejected" &&
        l.start <= date &&
        date <= l.end,
    );
    if (leave) result.push({ member, leave });
  }
  return result;
}
