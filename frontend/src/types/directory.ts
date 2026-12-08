export type EmployeeStatus = "active" | "inactive";

export interface Employee {
  id: string;
  /** Unique. Leave records point to the employee by name, so it can't be edited. */
  name: string;
  role: string;
  department: string;
  startDate: string; // YYYY-MM-DD
  /** Name of the manager, or null. */
  manager: string | null;
  status: EmployeeStatus;
}

export type NewEmployee = Omit<Employee, "id">;

/** Yearly allowance for everyone who holds a position. */
export interface LeavePolicy {
  position: string;
  vacation: number;
  pto: number;
  unpaid: number;
}
