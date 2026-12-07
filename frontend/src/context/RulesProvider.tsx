import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { initialRules } from "../data/mock";
import type { ConstraintRule } from "../types/leave";
import { RulesContext } from "./rulesContext";
import type { RulesContextValue } from "./rulesContext";

export default function RulesProvider({ children }: { children: ReactNode }) {
  const [rules, setRules] = useState<ConstraintRule[]>(initialRules);

  const value = useMemo<RulesContextValue>(
    () => ({
      rules,
      addRule: (rule) => setRules((prev) => [...prev, { ...rule, id: `rule-${Date.now()}` } as ConstraintRule]),
      updateRule: (id, rule) =>
        setRules((prev) => prev.map((r) => (r.id === id ? ({ ...rule, id } as ConstraintRule) : r))),
      toggleRule: (id) => setRules((prev) => prev.map((r) => (r.id === id ? { ...r, active: !r.active } : r))),
      deleteRule: (id) => setRules((prev) => prev.filter((r) => r.id !== id)),
    }),
    [rules],
  );

  return <RulesContext.Provider value={value}>{children}</RulesContext.Provider>;
}
