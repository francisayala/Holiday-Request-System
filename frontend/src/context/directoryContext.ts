import { createContext } from "react";
import type { Employee, EmployeeStatus, LeavePolicy, NewEmployee } from "../types/directory";
import type { Balance, LeaveType } from "../types/leave";

export interface DirectoryContextValue {
  employees: Employee[];
  /** Employees currently working. Calendars, rules and availability only count these. */
  activeTeam: Employee[];
  policies: LeavePolicy[];
  balancesFor: (name: string) => Record<LeaveType, Balance>;
  addEmployee: (employee: NewEmployee) => void;
  updateEmployee: (id: string, employee: NewEmployee) => void;
  setEmployeeStatus: (id: string, status: EmployeeStatus) => void;
  addPolicy: (policy: LeavePolicy) => void;
  updatePolicy: (position: string, policy: LeavePolicy) => void;
  deletePolicy: (position: string) => void;
}

export const DirectoryContext = createContext<DirectoryContextValue | null>(null);
