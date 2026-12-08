import { useState } from "react";
import Card from "../../components/ui/Card";
import Field, { inputClass } from "../../components/ui/FormField";
import { emptyEmployeeForm, employeeToForm, toNewEmployee, validateEmployeeForm } from "../../lib/directoryForms";
import type { EmployeeFormErrors, EmployeeFormState } from "../../lib/directoryForms";
import type { Employee, LeavePolicy, NewEmployee } from "../../types/directory";

interface EmployeeFormProps {
  /** The employee being edited, or null to add one. */
  initial: Employee | null;
  employees: Employee[];
  policies: LeavePolicy[];
  today: string;
  onSave: (employee: NewEmployee) => void;
  onCancel: () => void;
}

export default function EmployeeForm({ initial, employees, policies, today, onSave, onCancel }: EmployeeFormProps) {
  const [form, setForm] = useState<EmployeeFormState>(initial ? employeeToForm(initial) : emptyEmployeeForm);
  const [errors, setErrors] = useState<EmployeeFormErrors>({});

  const positions = policies.map((p) => p.position);
  const departments = [...new Set(employees.map((e) => e.department))];
  const managers = employees.filter((e) => e.status === "active" && e.id !== initial?.id);
  const policy = policies.find((p) => p.position === form.role);

  const set = <K extends keyof EmployeeFormState>(key: K, value: EmployeeFormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));
  const invalid = (key: keyof EmployeeFormState) => (errors[key] ? true : undefined);
  const describedBy = (id: string, key: keyof EmployeeFormState) => (errors[key] ? `${id}-error` : undefined);

  const submit = () => {
    const found = validateEmployeeForm(form, { employees, positions, editingId: initial?.id ?? null, today });
    setErrors(found);
    if (Object.keys(found).length === 0) onSave(toNewEmployee(form, initial?.status ?? "active"));
  };

  const roleChanged = initial !== null && initial.role !== form.role && form.role !== "";

  return (
    <Card title={initial ? `Edit ${initial.name}` : "Add employee"}>
      <div className="grid gap-5 md:grid-cols-2">
        <Field
          label="Full name"
          htmlFor="emp-name"
          error={errors.name}
          hint={initial ? "Names can't be changed because leave records use them." : undefined}
        >
          <input
            id="emp-name"
            type="text"
            value={form.name}
            readOnly={initial !== null}
            onChange={(e) => set("name", e.target.value)}
            aria-invalid={invalid("name")}
            aria-describedby={describedBy("emp-name", "name")}
            className={`${inputClass} read-only:bg-slate-50 read-only:text-slate-500`}
          />
        </Field>

        <Field label="Position" htmlFor="emp-role" error={errors.role}>
          <select
            id="emp-role"
            value={form.role}
            onChange={(e) => set("role", e.target.value)}
            aria-invalid={invalid("role")}
            aria-describedby={describedBy("emp-role", "role")}
            className={inputClass}
          >
            <option value="">Choose...</option>
            {positions.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Department" htmlFor="emp-department" error={errors.department}>
          <input
            id="emp-department"
            type="text"
            list="emp-departments"
            value={form.department}
            onChange={(e) => set("department", e.target.value)}
            aria-invalid={invalid("department")}
            aria-describedby={describedBy("emp-department", "department")}
            className={inputClass}
          />
          <datalist id="emp-departments">
            {departments.map((d) => (
              <option key={d} value={d} />
            ))}
          </datalist>
        </Field>

        <Field label="Start date" htmlFor="emp-start" error={errors.startDate}>
          <input
            id="emp-start"
            type="date"
            max={today}
            value={form.startDate}
            onChange={(e) => set("startDate", e.target.value)}
            aria-invalid={invalid("startDate")}
            aria-describedby={describedBy("emp-start", "startDate")}
            className={inputClass}
          />
        </Field>

        <Field label="Manager" htmlFor="emp-manager" error={errors.manager}>
          <select
            id="emp-manager"
            value={form.manager}
            onChange={(e) => set("manager", e.target.value)}
            aria-invalid={invalid("manager")}
            aria-describedby={describedBy("emp-manager", "manager")}
            className={inputClass}
          >
            <option value="">No manager</option>
            {managers.map((m) => (
              <option key={m.id} value={m.name}>
                {m.name}
              </option>
            ))}
          </select>
        </Field>

        <div className="rounded-xl bg-slate-50 px-4 py-3 text-sm md:self-end">
          {policy ? (
            <>
              <p className="font-medium text-slate-800">Policy for {policy.position}</p>
              <p className="text-xs text-slate-500">
                {policy.vacation} vacation, {policy.pto} PTO and {policy.unpaid} unpaid days per year.
              </p>
              {roleChanged && (
                <p className="mt-1 text-xs text-amber-700">Their balances update as soon as you save.</p>
              )}
            </>
          ) : (
            <p className="text-xs text-slate-500">Choose a position to see its yearly allowance.</p>
          )}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={submit}
          className="rounded-xl bg-brand px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark"
        >
          {initial ? "Save changes" : "Add employee"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          Cancel
        </button>
      </div>
    </Card>
  );
}
