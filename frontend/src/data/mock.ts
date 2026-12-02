import type { Balance, Holiday, LeaveEntry, TeamMember } from "../types/leave";

// Temporary data. In Phase 4 this comes from the FastAPI backend.

export const currentUser = { name: "Ana Torres", firstName: "Ana", role: "Employee" };

export const MAX_ABSENCE_PERCENT = 50;

export const team: TeamMember[] = [
  { name: "Ana Torres", role: "Developer" },
  { name: "John Smith", role: "Developer" },
  { name: "Maria Lopez", role: "Designer" },
  { name: "David Kim", role: "Product Manager" },
  { name: "Sarah Johnson", role: "QA Engineer" },
];

export const balances: {
  vacation: Balance;
  pto: Balance;
  unpaid: Balance;
  carryover: number;
} = {
  vacation: { remaining: 18, total: 25 },
  pto: { remaining: 3, total: 5 },
  unpaid: { remaining: 1, total: 5 },
  carryover: 2,
};

export const leaves: LeaveEntry[] = [
  { id: "l1", employee: "Ana Torres", type: "vacation", start: "2026-12-10", end: "2026-12-11", status: "approved" },
  { id: "l2", employee: "Ana Torres", type: "pto", start: "2026-12-16", end: "2026-12-16", status: "pending" },
  { id: "l3", employee: "Ana Torres", type: "unpaid", start: "2026-12-30", end: "2026-12-30", status: "pending" },
  { id: "l4", employee: "John Smith", type: "vacation", start: "2026-12-14", end: "2026-12-18", status: "approved" },
  { id: "l5", employee: "Maria Lopez", type: "pto", start: "2026-12-21", end: "2026-12-24", status: "approved" },
  { id: "l6", employee: "Sarah Johnson", type: "pto", start: "2026-12-22", end: "2026-12-23", status: "approved" },
  { id: "l7", employee: "David Kim", type: "vacation", start: "2026-12-28", end: "2027-01-01", status: "approved" },
];

export const holidays: Holiday[] = [
  { date: "2026-12-25", name: "Christmas Day" },
  { date: "2027-01-01", name: "New Year's Day" },
];
