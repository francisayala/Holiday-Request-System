import type {
  Balance,
  Holiday,
  LeaveEntry,
  LeaveType,
  RestrictedPeriod,
  TeamMember,
} from "../types/leave";

// Temporary data. In Phase 4 this comes from the FastAPI backend.

export const currentUser = {
  name: "Ana Torres",
  firstName: "Ana",
  role: "Employee",
};

export const MAX_ABSENCE_PERCENT = 50;

export const team: TeamMember[] = [
  { name: "Ana Torres", role: "Developer", department: "Engineering" },
  { name: "John Smith", role: "Developer", department: "Enginnering" },
  { name: "Maria Lopez", role: "Designer", department: "Desinger" },
  { name: "David Kim", role: "Product Manager", department: "Product Manager" },
  { name: "Sarah Johnson", role: "QA Engineer", department: "Engineering" },
];

// `remaining` already excludes approved leave. Pending requests are reserved on top of it.
export const balances: Record<LeaveType, Balance> = {
  vacation: { remaining: 18, total: 25 },
  pto: { remaining: 4, total: 5 },
  unpaid: { remaining: 4, total: 5 },
};

export const carryoverDays = 2;

export const leaves: LeaveEntry[] = [
  {
    id: "h1",
    employee: "Ana Torres",
    type: "unpaid",
    start: "2026-03-13",
    end: "2026-03-13",
    status: "approved",
    note: "Moving day",
  },
  {
    id: "h2",
    employee: "Ana Torres",
    type: "pto",
    start: "2026-05-04",
    end: "2026-05-04",
    status: "approved",
    note: "Bank appointment",
  },
  {
    id: "h3",
    employee: "Ana Torres",
    type: "vacation",
    start: "2026-08-10",
    end: "2026-08-14",
    status: "approved",
    note: "Summer break",
  },
  {
    id: "h4",
    employee: "Ana Torres",
    type: "pto",
    start: "2026-11-06",
    end: "2026-11-06",
    status: "rejected",
    note: "Team coverage",
  },
  {
    id: "l1",
    employee: "Ana Torres",
    type: "vacation",
    start: "2026-12-10",
    end: "2026-12-11",
    status: "approved",
    note: "Long weekend",
  },
  {
    id: "l2",
    employee: "Ana Torres",
    type: "pto",
    start: "2026-12-16",
    end: "2026-12-16",
    status: "pending",
  },
  {
    id: "l3",
    employee: "Ana Torres",
    type: "unpaid",
    start: "2026-12-30",
    end: "2026-12-30",
    status: "pending",
  },
  {
    id: "l4",
    employee: "John Smith",
    type: "vacation",
    start: "2026-12-14",
    end: "2026-12-18",
    status: "approved",
  },
  {
    id: "l5",
    employee: "Maria Lopez",
    type: "pto",
    start: "2026-12-21",
    end: "2026-12-24",
    status: "approved",
  },
  {
    id: "l6",
    employee: "Sarah Johnson",
    type: "pto",
    start: "2026-12-22",
    end: "2026-12-23",
    status: "approved",
  },
  {
    id: "l7",
    employee: "David Kim",
    type: "vacation",
    start: "2026-12-28",
    end: "2027-01-01",
    status: "approved",
  },
];

export const holidays: Holiday[] = [
  { date: "2026-12-25", name: "Christmas Day" },
  { date: "2027-01-01", name: "New Year's Day" },
];

// Hard restrictions: requests that overlap these periods cannot be submitted.
export const restrictedPeriods: RestrictedPeriod[] = [
  { start: "2027-01-11", end: "2027-01-15", name: "Product launch week" },
];
