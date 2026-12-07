import type { ConstraintRule, NewRule, RuleScope, RuleSeverity } from "../types/leave";

export interface RuleFormState {
  kind: "absence-limit" | "blocked-dates";
  name: string;
  scopeKind: RuleScope["kind"];
  scopeValue: string;
  unit: "percent" | "count";
  limitValue: string;
  useWindow: boolean;
  windowStart: string;
  windowEnd: string;
  start: string;
  end: string;
  severity: RuleSeverity;
}

export type RuleFormErrors = Partial<Record<keyof RuleFormState, string>>;

export const emptyForm: RuleFormState = {
  kind: "absence-limit",
  name: "",
  scopeKind: "company",
  scopeValue: "",
  unit: "percent",
  limitValue: "",
  useWindow: false,
  windowStart: "",
  windowEnd: "",
  start: "",
  end: "",
  severity: "warning",
};

export function toForm(rule: ConstraintRule): RuleFormState {
  if (rule.kind === "blocked-dates") {
    return { ...emptyForm, kind: "blocked-dates", name: rule.name, start: rule.start, end: rule.end, severity: rule.severity };
  }
  return {
    ...emptyForm,
    kind: "absence-limit",
    name: rule.name,
    scopeKind: rule.scope.kind,
    scopeValue: rule.scope.kind === "company" ? "" : rule.scope.value,
    unit: rule.limit.unit,
    limitValue: String(rule.limit.value),
    useWindow: rule.window !== undefined,
    windowStart: rule.window?.start ?? "",
    windowEnd: rule.window?.end ?? "",
    severity: rule.severity,
  };
}

export function validateForm(form: RuleFormState): RuleFormErrors {
  const errors: RuleFormErrors = {};

  if (form.name.trim() === "") errors.name = "Give the rule a name.";

  if (form.kind === "blocked-dates") {
    if (form.start === "") errors.start = "Choose the first date.";
    if (form.end === "") errors.end = "Choose the last date.";
    if (form.start !== "" && form.end !== "" && form.end < form.start) {
      errors.end = "The end date can't be before the start date.";
    }
    return errors;
  }

  if (form.scopeKind !== "company" && form.scopeValue === "") {
    errors.scopeValue = form.scopeKind === "department" ? "Choose a department." : "Choose a position.";
  }

  const value = Number(form.limitValue);
  if (form.limitValue.trim() === "" || !Number.isInteger(value)) {
    errors.limitValue = "Enter a whole number.";
  } else if (form.unit === "percent" && (value < 1 || value > 100)) {
    errors.limitValue = "Use a percentage between 1 and 100.";
  } else if (form.unit === "count" && value < 1) {
    errors.limitValue = "The limit must be at least 1 person.";
  }

  if (form.useWindow) {
    if (form.windowStart === "") errors.windowStart = "Choose the first date.";
    if (form.windowEnd === "") errors.windowEnd = "Choose the last date.";
    if (form.windowStart !== "" && form.windowEnd !== "" && form.windowEnd < form.windowStart) {
      errors.windowEnd = "The end date can't be before the start date.";
    }
  }

  return errors;
}

/** Call only after validateForm returned no errors. */
export function toRule(form: RuleFormState): NewRule {
  const name = form.name.trim();

  if (form.kind === "blocked-dates") {
    return { kind: "blocked-dates", name, active: true, start: form.start, end: form.end, severity: form.severity };
  }

  const scope: RuleScope =
    form.scopeKind === "company" ? { kind: "company" } : { kind: form.scopeKind, value: form.scopeValue };

  return {
    kind: "absence-limit",
    name,
    active: true,
    scope,
    limit: { unit: form.unit, value: Number(form.limitValue) },
    window: form.useWindow ? { start: form.windowStart, end: form.windowEnd } : undefined,
    severity: form.severity,
  };
}
