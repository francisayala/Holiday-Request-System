import { createContext } from "react";
import type { ConstraintRule, NewRule } from "../types/leave";

export interface RulesContextValue {
  rules: ConstraintRule[];
  addRule: (rule: NewRule) => void;
  updateRule: (id: string, rule: NewRule) => void;
  toggleRule: (id: string) => void;
  deleteRule: (id: string) => void;
}

export const RulesContext = createContext<RulesContextValue | null>(null);
