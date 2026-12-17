import type { Holiday, LeaveEntry, TeamMember } from "../types/leave";
import { awayOn } from "./availability";
import { addDays } from "./dates";
import { isWorkingDay } from "./workdays";

export type MemberStatus =
  | { kind: "away"; leave: LeaveEntry }
  | { kind: "upcoming"; leave: LeaveEntry }
  | { kind: "available" };

/** Where one person stands today: on leave now, with leave coming up, or with nothing planned. */
export function memberStatus(name: string, today: string, leaves: LeaveEntry[]): MemberStatus {
  const ahead = leaves
    .filter((l) => l.employee === name && l.status !== "rejected" && l.end >= today)
    .sort((a, b) => a.start.localeCompare(b.start));

  const current = ahead.find((l) => l.start <= today);
  if (current) return { kind: "away", leave: current };
  return ahead[0] ? { kind: "upcoming", leave: ahead[0] } : { kind: "available" };
}

export interface PositionCoverage {
  role: string;
  headcount: number;
  /** People of this position on leave today. Empty on weekends and holidays. */
  away: TeamMember[];
  /** The next leave that starts after today, if any. */
  next: LeaveEntry | null;
}

export function coverageByPosition(
  members: TeamMember[],
  leaves: LeaveEntry[],
  today: string,
  holidays: Holiday[],
): PositionCoverage[] {
  const roles = [...new Set(members.map((m) => m.role))].sort();
  const working = isWorkingDay(today, holidays);

  return roles.map((role) => {
    const group = members.filter((m) => m.role === role);
    const names = new Set(group.map((m) => m.name));
    const next =
      leaves
        .filter((l) => names.has(l.employee) && l.status !== "rejected" && l.start > today)
        .sort((a, b) => a.start.localeCompare(b.start))[0] ?? null;

    return {
      role,
      headcount: group.length,
      away: working ? awayOn(today, group, leaves).map((a) => a.member) : [],
      next,
    };
  });
}

export interface DayAvailability {
  date: string;
  working: boolean;
  /** Name of the public holiday, if it is one. */
  holiday?: string;
  away: number;
  total: number;
  percent: number;
}

export function weekAvailability(
  days: string[],
  members: TeamMember[],
  leaves: LeaveEntry[],
  holidays: Holiday[],
): DayAvailability[] {
  return days.map((date) => {
    const working = isWorkingDay(date, holidays);
    const away = working ? awayOn(date, members, leaves).length : 0;
    return {
      date,
      working,
      holiday: holidays.find((h) => h.date === date)?.name,
      away,
      total: members.length,
      percent: members.length === 0 ? 0 : Math.round((away / members.length) * 100),
    };
  });
}

/** Leave that is happening now or starts within the next `horizonDays` days, soonest first. */
export function upcomingAbsences(
  members: TeamMember[],
  leaves: LeaveEntry[],
  today: string,
  horizonDays: number,
): LeaveEntry[] {
  const names = new Set(members.map((m) => m.name));
  const horizon = addDays(today, horizonDays);
  return leaves
    .filter((l) => names.has(l.employee) && l.status !== "rejected" && l.end >= today && l.start <= horizon)
    .sort((a, b) => a.start.localeCompare(b.start) || a.employee.localeCompare(b.employee));
}
