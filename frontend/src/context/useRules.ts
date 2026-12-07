import { useContext } from "react";
import { RulesContext } from "./rulesContext";

export function useRules() {
  const context = useContext(RulesContext);
  if (!context) throw new Error("useRules must be used inside <RulesProvider>");
  return context;
}
