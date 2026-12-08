import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { baselineUsed, initialEmployees, initialPolicies } from "../data/mock";
import { buildBalances } from "../lib/entitlements";
import type { Employee, LeavePolicy } from "../types/directory";
import { DirectoryContext } from "./directoryContext";
import type { DirectoryContextValue } from "./directoryContext";

export default function DirectoryProvider({ children }: { children: ReactNode }) {
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
  const [policies, setPolicies] = useState<LeavePolicy[]>(initialPolicies);

  const value = useMemo<DirectoryContextValue>(
    () => ({
      employees,
      policies,
      activeTeam: employees.filter((e) => e.status === "active"),
      balancesFor: (name) => {
        const employee = employees.find((e) => e.name === name);
        return buildBalances(employee?.role ?? "", name, policies, baselineUsed);
      },
      addEmployee: (employee) =>
        setEmployees((prev) => [...prev, { ...employee, id: `emp-${Date.now()}` }]),
      updateEmployee: (id, employee) =>
        setEmployees((prev) => prev.map((e) => (e.id === id ? { ...employee, id } : e))),
      setEmployeeStatus: (id, status) =>
        setEmployees((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e))),
      addPolicy: (policy) => setPolicies((prev) => [...prev, policy]),
      updatePolicy: (position, policy) =>
        setPolicies((prev) => prev.map((p) => (p.position === position ? { ...policy, position } : p))),
      // A position that people still hold keeps its policy. The screen explains why.
      deletePolicy: (position) =>
        setPolicies((prev) =>
          employees.some((e) => e.role === position) ? prev : prev.filter((p) => p.position !== position),
        ),
    }),
    [employees, policies],
  );

  return <DirectoryContext.Provider value={value}>{children}</DirectoryContext.Provider>;
}
