import { useState } from "react";
import { CheckCircle2, Plus, Search, UserCheck, UserMinus, Users, X } from "lucide-react";
import Avatar from "../../components/ui/Avatar";
import Card from "../../components/ui/Card";
import StatCard from "../../components/ui/StatCard";
import { useDirectory } from "../../context/useDirectory";
import { useLeaves } from "../../context/useLeaves";
import { currentUser, holidays } from "../../data/mock";
import { summarizeBalance } from "../../lib/balances";
import { formatShortDate, tenure, toISO } from "../../lib/dates";
import { pluralDays } from "../../lib/format";
import { leaveTypeStyles } from "../../lib/leaveStyles";
import type { Employee, EmployeeStatus, NewEmployee } from "../../types/directory";
import type { LeaveType } from "../../types/leave";
import EmployeeForm from "./EmployeeForm";

type StatusFilter = EmployeeStatus | "all";

const statusFilters: { value: StatusFilter; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "all", label: "All" },
];

const selectClass =
  "mt-1 block rounded-xl border border-slate-200 bg-white py-2 pl-3 pr-8 text-sm text-slate-700";

function StatusPill({ status }: { status: EmployeeStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
        status === "active" ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"
      }`}
    >
      {status === "active" ? "Active" : "Inactive"}
    </span>
  );
}

export default function EmployeesPage() {
  const { employees, policies, balancesFor, addEmployee, updateEmployee, setEmployeeStatus } = useDirectory();
  const { leaves } = useLeaves();
  const today = toISO(new Date());

  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("all");
  const [role, setRole] = useState("all");
  const [status, setStatus] = useState<StatusFilter>("active");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Employee | "new" | null>(null);
  const [confirmDeactivate, setConfirmDeactivate] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const departments = [...new Set(employees.map((e) => e.department))].sort();
  const roles = [...new Set(employees.map((e) => e.role))].sort();

  const q = query.trim().toLowerCase();
  const visible = employees
    .filter(
      (e) =>
        (status === "all" || e.status === status) &&
        (department === "all" || e.department === department) &&
        (role === "all" || e.role === role) &&
        (q === "" || e.name.toLowerCase().includes(q)),
    )
    .sort((a, b) => a.name.localeCompare(b.name));

  const selected = visible.find((e) => e.id === selectedId) ?? visible[0] ?? null;

  const activeCount = employees.filter((e) => e.status === "active").length;
  const inactiveCount = employees.length - activeCount;
  const awayToday = employees.filter(
    (e) =>
      e.status === "active" &&
      leaves.some((l) => l.employee === e.name && l.status !== "rejected" && l.start <= today && today <= l.end),
  ).length;

  const filtersActive = query !== "" || department !== "all" || role !== "all" || status !== "active";

  const available = (e: Employee, type: LeaveType) =>
    summarizeBalance(type, balancesFor(e.name), leaves, e.name, holidays);

  const handleSave = (employee: NewEmployee) => {
    if (editing === "new") {
      addEmployee(employee);
      setNotice(`${employee.name} was added with the ${employee.role} policy.`);
    } else if (editing) {
      updateEmployee(editing.id, employee);
      setNotice(`${employee.name} was updated.`);
    }
    setEditing(null);
  };

  const changeStatus = (employee: Employee, next: EmployeeStatus) => {
    setEmployeeStatus(employee.id, next);
    setConfirmDeactivate(false);
    setNotice(
      next === "inactive"
        ? `${employee.name} is now inactive and no longer counts in calendars or availability.`
        : `${employee.name} is active again.`,
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Employees</h1>
          <p className="mt-1 text-sm text-slate-500">
            Who works here, their position and how much leave they have left.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing("new");
            setNotice(null);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark"
        >
          <Plus size={16} aria-hidden="true" />
          Add employee
        </button>
      </div>

      {notice && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          <CheckCircle2 size={18} className="mt-px shrink-0" aria-hidden="true" />
          <p className="flex-1">{notice}</p>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss message"
            className="rounded-md p-0.5 text-emerald-700 hover:bg-emerald-100"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {editing && (
        <EmployeeForm
          key={editing === "new" ? "new" : editing.id}
          initial={editing === "new" ? null : editing}
          employees={employees}
          policies={policies}
          today={today}
          onSave={handleSave}
          onCancel={() => setEditing(null)}
        />
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Users} tone="blue" value={String(activeCount)} label="Active employees" />
        <StatCard icon={UserCheck} tone="green" value={String(awayToday)} label="Away today" />
        <StatCard icon={UserMinus} tone="violet" value={String(inactiveCount)} label="Inactive" />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <Card>
            <div className="mb-5 flex flex-wrap items-end gap-3">
              <div className="min-w-48 flex-1">
                <label htmlFor="emp-search" className="text-xs font-medium text-slate-500">
                  Search
                </label>
                <div className="relative mt-1">
                  <Search
                    size={16}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="emp-search"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Name"
                    className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-700 placeholder:text-slate-400"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="emp-filter-department" className="text-xs font-medium text-slate-500">
                  Department
                </label>
                <select
                  id="emp-filter-department"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className={selectClass}
                >
                  <option value="all">All</option>
                  {departments.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="emp-filter-role" className="text-xs font-medium text-slate-500">
                  Position
                </label>
                <select
                  id="emp-filter-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className={selectClass}
                >
                  <option value="all">All</option>
                  {roles.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="emp-filter-status" className="text-xs font-medium text-slate-500">
                  Status
                </label>
                <select
                  id="emp-filter-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as StatusFilter)}
                  className={selectClass}
                >
                  {statusFilters.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>
              {filtersActive && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setDepartment("all");
                    setRole("all");
                    setStatus("active");
                  }}
                  className="pb-2.5 text-xs font-medium text-brand hover:underline"
                >
                  Clear filters
                </button>
              )}
            </div>

            {visible.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">
                No employees match these filters. Clear a filter to see more.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs text-slate-400">
                      <th scope="col" className="pb-2 font-medium">Employee</th>
                      <th scope="col" className="pb-2 font-medium">Department</th>
                      <th scope="col" className="pb-2 font-medium">Started</th>
                      <th scope="col" className="pb-2 font-medium">Status</th>
                      <th scope="col" className="pb-2 font-medium">Vacation left</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((e) => {
                      const isSelected = e.id === selected?.id;
                      const vacation = available(e, "vacation");
                      return (
                        <tr
                          key={e.id}
                          onClick={() => {
                            setSelectedId(e.id);
                            setConfirmDeactivate(false);
                          }}
                          className={`cursor-pointer border-b border-slate-100 last:border-0 ${
                            isSelected ? "bg-blue-50" : "hover:bg-slate-50"
                          } ${e.status === "inactive" ? "text-slate-400" : ""}`}
                        >
                          <td className="py-3 pl-2 pr-3">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedId(e.id);
                                setConfirmDeactivate(false);
                              }}
                              aria-pressed={isSelected}
                              className="flex items-center gap-2.5 text-left"
                            >
                              <Avatar name={e.name} size="sm" />
                              <span>
                                <span className="block font-medium text-slate-800">{e.name}</span>
                                <span className="block text-xs text-slate-500">{e.role}</span>
                              </span>
                            </button>
                          </td>
                          <td className="py-3 pr-3 text-slate-600">{e.department}</td>
                          <td className="py-3 pr-3 text-slate-600">{formatShortDate(e.startDate)}</td>
                          <td className="py-3 pr-3">
                            <StatusPill status={e.status} />
                          </td>
                          <td className="py-3 pr-2 text-slate-600">
                            {vacation.available} of {vacation.total}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>

        <div className="lg:col-span-2">
          {selected ? (
            <Card title="Employee details">
              <div className="flex items-center gap-3">
                <Avatar name={selected.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">{selected.name}</p>
                  <p className="truncate text-xs text-slate-500">
                    {selected.role} · {selected.department}
                  </p>
                </div>
                <StatusPill status={selected.status} />
              </div>

              <dl className="mt-5 space-y-2 rounded-xl bg-slate-50 px-4 py-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Started</dt>
                  <dd className="text-right font-medium text-slate-800">
                    {formatShortDate(selected.startDate)}
                    <span className="block text-xs font-normal text-slate-500">
                      {tenure(selected.startDate, today)}
                    </span>
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Manager</dt>
                  <dd className="font-medium text-slate-800">{selected.manager ?? "None"}</dd>
                </div>
              </dl>

              <h3 className="mb-3 mt-6 text-xs font-medium text-slate-400">
                Yearly allowance ({selected.role} policy)
              </h3>
              <ul className="space-y-3">
                {(["vacation", "pto", "unpaid"] as const).map((type) => {
                  const b = available(selected, type);
                  const style = leaveTypeStyles[type];
                  return (
                    <li key={type} className="flex items-center justify-between gap-3 text-sm">
                      <span className="flex items-center gap-2 text-slate-700">
                        <span className={`h-2 w-2 rounded-full ${style.dot}`} aria-hidden="true" />
                        {style.label}
                      </span>
                      <span className="text-slate-600">
                        <span className="font-medium text-slate-800">{pluralDays(b.available)}</span> left of {b.total}
                        {b.pending > 0 && <span className="text-xs text-slate-400"> · {b.pending} pending</span>}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-6 border-t border-slate-100 pt-5">
                {confirmDeactivate ? (
                  <div className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
                    <p>
                      Make {selected.name} inactive? They stop counting in calendars, limits and approvals. Their leave
                      history is kept.
                    </p>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => changeStatus(selected, "inactive")}
                        className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-700"
                      >
                        Make inactive
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeactivate(false)}
                        className="rounded-lg border border-amber-300 px-3 py-1.5 text-xs font-medium text-amber-900 hover:bg-amber-100"
                      >
                        Keep active
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(selected);
                        setNotice(null);
                      }}
                      className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Edit
                    </button>
                    {selected.status === "active" ? (
                      <button
                        type="button"
                        disabled={selected.name === currentUser.name}
                        title={selected.name === currentUser.name ? "You can't deactivate your own account." : undefined}
                        onClick={() => setConfirmDeactivate(true)}
                        className="rounded-xl border border-rose-200 px-4 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400 disabled:hover:bg-transparent"
                      >
                        Make inactive
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => changeStatus(selected, "active")}
                        className="rounded-xl border border-emerald-200 px-4 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
                      >
                        Reactivate
                      </button>
                    )}
                  </div>
                )}
                {selected.name === currentUser.name && (
                  <p className="mt-2 text-xs text-slate-400">This is you, so you can't make your own account inactive.</p>
                )}
              </div>
            </Card>
          ) : (
            <Card title="Employee details">
              <p className="py-6 text-center text-sm text-slate-500">Select an employee to see their details.</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
