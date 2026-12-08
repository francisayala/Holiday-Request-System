import type { Employee, LeavePolicy } from "../types/directory";
import type { ConstraintRule, Holiday, LeaveEntry, LeaveType } from "../types/leave";

// Temporary data. In Phase 4 this comes from the FastAPI backend.

export const currentUser = { name: "Ana Torres", firstName: "Ana", role: "Employee" };

export const carryoverDays = 2;

export const leaves: LeaveEntry[] = [
  { id: "h1", employee: "Ana Torres", type: "unpaid", start: "2026-03-13", end: "2026-03-13", status: "approved", note: "Moving day" },
  { id: "h2", employee: "Ana Torres", type: "pto", start: "2026-05-04", end: "2026-05-04", status: "approved", note: "Bank appointment" },
  { id: "h3", employee: "Ana Torres", type: "vacation", start: "2026-08-10", end: "2026-08-14", status: "approved", note: "Summer break" },
  { id: "h4", employee: "Ana Torres", type: "pto", start: "2026-11-06", end: "2026-11-06", status: "rejected", note: "Team coverage" },
  { id: "l1", employee: "Ana Torres", type: "vacation", start: "2026-12-10", end: "2026-12-11", status: "approved", note: "Long weekend" },
  { id: "l2", employee: "Ana Torres", type: "pto", start: "2026-12-16", end: "2026-12-16", status: "pending" },
  { id: "l3", employee: "Ana Torres", type: "unpaid", start: "2026-12-30", end: "2026-12-30", status: "pending" },
  { id: "l4", employee: "John Smith", type: "vacation", start: "2026-12-14", end: "2026-12-18", status: "approved" },
  { id: "l5", employee: "Maria Lopez", type: "pto", start: "2026-12-21", end: "2026-12-24", status: "approved" },
  { id: "l6", employee: "Sarah Johnson", type: "pto", start: "2026-12-22", end: "2026-12-23", status: "approved" },
  { id: "l7", employee: "David Kim", type: "vacation", start: "2026-12-28", end: "2027-01-01", status: "approved" },
  { id: "l8", employee: "Sarah Johnson", type: "vacation", start: "2027-01-04", end: "2027-01-08", status: "approved" },
  { id: "l9", employee: "Maria Lopez", type: "pto", start: "2027-01-19", end: "2027-01-19", status: "pending", note: "Family errand" },
  { id: "l10", employee: "Maria Lopez", type: "vacation", start: "2027-01-04", end: "2027-01-06", status: "approved" },
  { id: "l11", employee: "John Smith", type: "pto", start: "2027-01-05", end: "2027-01-05", status: "pending", note: "Dentist appointment" },
  { id: "l12", employee: "David Kim", type: "unpaid", start: "2027-01-12", end: "2027-01-13", status: "pending", note: "Personal matter" },
  { id: "l13", employee: "Sarah Johnson", type: "vacation", start: "2027-02-01", end: "2027-02-05", status: "pending", note: "Ski trip" },
];

export const holidays: Holiday[] = [
  { date: "2026-12-25", name: "Christmas Day" },
  { date: "2027-01-01", name: "New Year's Day" },
];

// Starting rules. HR can change them from the Constraints screen.
export const initialRules: ConstraintRule[] = [
  {
    id: "rule-company",
    kind: "absence-limit",
    name: "Company-wide absence limit",
    active: true,
    scope: { kind: "company" },
    limit: { unit: "percent", value: 50 },
    severity: "warning",
  },
  {
    id: "rule-developers",
    kind: "absence-limit",
    name: "Developers coverage",
    active: true,
    scope: { kind: "position", value: "Developer" },
    limit: { unit: "count", value: 1 },
    severity: "warning",
  },
  {
    id: "rule-launch",
    kind: "blocked-dates",
    name: "Product launch week",
    active: true,
    start: "2027-01-11",
    end: "2027-01-15",
    severity: "blocked",
  },
];

export const initialEmployees: Employee[] = [
  { id: "e1", name: "Ana Torres", role: "Developer", department: "Engineering", startDate: "2022-03-14", manager: "David Kim", status: "active" },
  { id: "e2", name: "John Smith", role: "Developer", department: "Engineering", startDate: "2021-09-01", manager: "David Kim", status: "active" },
  { id: "e3", name: "Maria Lopez", role: "Designer", department: "Design", startDate: "2023-05-22", manager: "David Kim", status: "active" },
  { id: "e4", name: "David Kim", role: "Product Manager", department: "Product", startDate: "2020-01-13", manager: null, status: "active" },
  { id: "e5", name: "Sarah Johnson", role: "QA Engineer", department: "Engineering", startDate: "2024-02-05", manager: "David Kim", status: "active" },
];

// Yearly allowance by position. HR edits these on the Policies screen.
export const initialPolicies: LeavePolicy[] = [
  { position: "Developer", vacation: 25, pto: 5, unpaid: 5 },
  { position: "Designer", vacation: 25, pto: 5, unpaid: 5 },
  { position: "Product Manager", vacation: 30, pto: 5, unpaid: 5 },
  { position: "QA Engineer", vacation: 25, pto: 5, unpaid: 5 },
];

// Days each person had already used before this session. The backend will compute this from a ledger.
export const baselineUsed: Record<string, Record<LeaveType, number>> = {
  "Ana Torres": { vacation: 7, pto: 1, unpaid: 1 },
  "John Smith": { vacation: 11, pto: 0, unpaid: 0 },
  "Maria Lopez": { vacation: 5, pto: 2, unpaid: 0 },
  "David Kim": { vacation: 16, pto: 0, unpaid: 0 },
  "Sarah Johnson": { vacation: 13, pto: 2, unpaid: 0 },
};
