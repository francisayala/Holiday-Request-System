import type { Employee, EmployeeStatus, LeavePolicy, NewEmployee } from "../types/directory";

// ---------- employees ----------

export interface EmployeeFormState {
  name: string;
  role: string;
  department: string;
  startDate: string;
  /** "" means no manager. */
  manager: string;
}

export type EmployeeFormErrors = Partial<Record<keyof EmployeeFormState, string>>;

export const emptyEmployeeForm: EmployeeFormState = {
  name: "",
  role: "",
  department: "",
  startDate: "",
  manager: "",
};

export function employeeToForm(e: Employee): EmployeeFormState {
  return { name: e.name, role: e.role, department: e.department, startDate: e.startDate, manager: e.manager ?? "" };
}

export interface EmployeeFormContext {
  employees: Employee[];
  positions: string[];
  /** Id of the employee being edited, or null when creating one. */
  editingId: string | null;
  /** Latest allowed start date (YYYY-MM-DD), usually today. */
  today: string;
}

export function validateEmployeeForm(form: EmployeeFormState, ctx: EmployeeFormContext): EmployeeFormErrors {
  const errors: EmployeeFormErrors = {};
  const name = form.name.trim();

  if (name === "") {
    errors.name = "Enter the employee's full name.";
  } else if (ctx.employees.some((e) => e.id !== ctx.editingId && e.name.toLowerCase() === name.toLowerCase())) {
    errors.name = "Someone with this name already exists.";
  }

  if (form.role === "") errors.role = "Choose a position.";
  else if (!ctx.positions.includes(form.role)) errors.role = "This position has no leave policy.";

  if (form.department.trim() === "") errors.department = "Enter a department.";

  if (form.startDate === "") errors.startDate = "Choose the start date.";
  else if (form.startDate > ctx.today) errors.startDate = "The start date can't be in the future.";

  if (form.manager !== "" && form.manager === name) errors.manager = "A person can't manage themselves.";

  return errors;
}

/** Call only after validateEmployeeForm returned no errors. */
export function toNewEmployee(form: EmployeeFormState, status: EmployeeStatus): NewEmployee {
  return {
    name: form.name.trim(),
    role: form.role,
    department: form.department.trim(),
    startDate: form.startDate,
    manager: form.manager === "" ? null : form.manager,
    status,
  };
}

// ---------- policies ----------

export interface PolicyFormState {
  position: string;
  vacation: string;
  pto: string;
  unpaid: string;
}

export type PolicyFormErrors = Partial<Record<keyof PolicyFormState, string>>;

export const emptyPolicyForm: PolicyFormState = { position: "", vacation: "", pto: "", unpaid: "" };

export function policyToForm(p: LeavePolicy): PolicyFormState {
  return { position: p.position, vacation: String(p.vacation), pto: String(p.pto), unpaid: String(p.unpaid) };
}

function checkDays(value: string): string | undefined {
  if (value.trim() === "") return "Enter a number of days.";
  const n = Number(value);
  if (!Number.isInteger(n)) return "Use a whole number.";
  if (n < 0 || n > 365) return "Use a number between 0 and 365.";
  return undefined;
}

export function validatePolicyForm(
  form: PolicyFormState,
  policies: LeavePolicy[],
  /** Position being edited, or null when creating one. */
  editing: string | null,
): PolicyFormErrors {
  const errors: PolicyFormErrors = {};
  const position = form.position.trim();

  if (position === "") {
    errors.position = "Enter the position's name.";
  } else if (editing === null && policies.some((p) => p.position.toLowerCase() === position.toLowerCase())) {
    errors.position = "This position already has a policy.";
  }

  const vacation = checkDays(form.vacation);
  const pto = checkDays(form.pto);
  const unpaid = checkDays(form.unpaid);
  if (vacation) errors.vacation = vacation;
  if (pto) errors.pto = pto;
  if (unpaid) errors.unpaid = unpaid;

  return errors;
}

/** Call only after validatePolicyForm returned no errors. */
export function toPolicy(form: PolicyFormState): LeavePolicy {
  return {
    position: form.position.trim(),
    vacation: Number(form.vacation),
    pto: Number(form.pto),
    unpaid: Number(form.unpaid),
  };
}
