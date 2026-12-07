import { useState } from "react";
import type { ReactNode } from "react";
import Card from "../../components/ui/Card";
import { emptyForm, toForm, toRule, validateForm } from "../../lib/ruleForm";
import type { RuleFormErrors, RuleFormState } from "../../lib/ruleForm";
import type { ConstraintRule, NewRule, RuleSeverity, TeamMember } from "../../types/leave";

const inputClass =
  "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 aria-[invalid=true]:border-rose-400";

function Field({
  label,
  htmlFor,
  error,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
      {error && (
        <p id={`${htmlFor}-error`} className="mt-1 text-xs text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
}

interface RuleFormProps {
  /** The rule being edited, or null to create a new one. */
  initial: ConstraintRule | null;
  team: TeamMember[];
  onSave: (rule: NewRule) => void;
  onCancel: () => void;
}

export default function RuleForm({ initial, team, onSave, onCancel }: RuleFormProps) {
  const [form, setForm] = useState<RuleFormState>(initial ? toForm(initial) : emptyForm);
  const [errors, setErrors] = useState<RuleFormErrors>({});

  const departments = [...new Set(team.map((m) => m.department))];
  const positions = [...new Set(team.map((m) => m.role))];

  const set = <K extends keyof RuleFormState>(key: K, value: RuleFormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const invalid = (key: keyof RuleFormState) => (errors[key] ? true : undefined);
  const describedBy = (id: string, key: keyof RuleFormState) => (errors[key] ? `${id}-error` : undefined);

  const submit = () => {
    const found = validateForm(form);
    setErrors(found);
    if (Object.keys(found).length === 0) onSave(toRule(form));
  };

  const isBlockedDates = form.kind === "blocked-dates";
  const severityOptions: { value: RuleSeverity; label: string; hint: string }[] = isBlockedDates
    ? [
        { value: "blocked", label: "Closed", hint: "Nobody can request leave in this period." },
        { value: "warning", label: "Needs approval", hint: "Requests are allowed, but a manager must approve with a reason." },
      ]
    : [
        { value: "warning", label: "Manager can override", hint: "Requests over the limit are flagged for a manager." },
        { value: "blocked", label: "Hard limit", hint: "Requests over the limit can't be sent." },
      ];

  return (
    <Card title={initial ? "Edit rule" : "New rule"}>
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Rule type" htmlFor="rule-kind">
          <select
            id="rule-kind"
            value={form.kind}
            disabled={initial !== null}
            onChange={(e) => {
              const kind = e.target.value === "blocked-dates" ? "blocked-dates" : "absence-limit";
              setForm((f) => ({ ...f, kind, severity: kind === "blocked-dates" ? "blocked" : "warning" }));
              setErrors({});
            }}
            className={`${inputClass} disabled:bg-slate-50 disabled:text-slate-400`}
          >
            <option value="absence-limit">Maximum absence at the same time</option>
            <option value="blocked-dates">Restricted dates</option>
          </select>
        </Field>

        <Field label="Name" htmlFor="rule-name" error={errors.name}>
          <input
            id="rule-name"
            type="text"
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            aria-invalid={invalid("name")}
            aria-describedby={describedBy("rule-name", "name")}
            placeholder={isBlockedDates ? "Year-end freeze" : "Design team coverage"}
            className={inputClass}
          />
        </Field>

        {isBlockedDates ? (
          <>
            <Field label="First date" htmlFor="rule-start" error={errors.start}>
              <input
                id="rule-start"
                type="date"
                value={form.start}
                onChange={(e) => set("start", e.target.value)}
                aria-invalid={invalid("start")}
                aria-describedby={describedBy("rule-start", "start")}
                className={inputClass}
              />
            </Field>
            <Field label="Last date" htmlFor="rule-end" error={errors.end}>
              <input
                id="rule-end"
                type="date"
                value={form.end}
                onChange={(e) => set("end", e.target.value)}
                aria-invalid={invalid("end")}
                aria-describedby={describedBy("rule-end", "end")}
                className={inputClass}
              />
            </Field>
          </>
        ) : (
          <>
            <Field label="Applies to" htmlFor="rule-scope">
              <select
                id="rule-scope"
                value={form.scopeKind}
                onChange={(e) => {
                  const value = e.target.value;
                  set("scopeKind", value === "department" ? "department" : value === "position" ? "position" : "company");
                  set("scopeValue", "");
                }}
                className={inputClass}
              >
                <option value="company">Whole company</option>
                <option value="department">A department</option>
                <option value="position">A position</option>
              </select>
            </Field>

            {form.scopeKind !== "company" ? (
              <Field
                label={form.scopeKind === "department" ? "Department" : "Position"}
                htmlFor="rule-scope-value"
                error={errors.scopeValue}
              >
                <select
                  id="rule-scope-value"
                  value={form.scopeValue}
                  onChange={(e) => set("scopeValue", e.target.value)}
                  aria-invalid={invalid("scopeValue")}
                  aria-describedby={describedBy("rule-scope-value", "scopeValue")}
                  className={inputClass}
                >
                  <option value="">Choose...</option>
                  {(form.scopeKind === "department" ? departments : positions).map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </Field>
            ) : (
              <div className="hidden md:block" />
            )}

            <Field label="Limit type" htmlFor="rule-unit">
              <select
                id="rule-unit"
                value={form.unit}
                onChange={(e) => set("unit", e.target.value === "count" ? "count" : "percent")}
                className={inputClass}
              >
                <option value="percent">Percentage of the group</option>
                <option value="count">Number of people</option>
              </select>
            </Field>

            <Field
              label={form.unit === "percent" ? "Maximum away (%)" : "Maximum away (people)"}
              htmlFor="rule-limit"
              error={errors.limitValue}
              hint="The most people allowed to be away on the same day."
            >
              <input
                id="rule-limit"
                type="number"
                min={1}
                max={form.unit === "percent" ? 100 : undefined}
                value={form.limitValue}
                onChange={(e) => set("limitValue", e.target.value)}
                aria-invalid={invalid("limitValue")}
                aria-describedby={describedBy("rule-limit", "limitValue")}
                className={inputClass}
              />
            </Field>

            <div className="md:col-span-2">
              <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={form.useWindow}
                  onChange={(e) => set("useWindow", e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-brand"
                />
                Only apply on certain dates
              </label>
              {form.useWindow && (
                <div className="mt-3 grid gap-5 md:grid-cols-2">
                  <Field label="From" htmlFor="rule-window-start" error={errors.windowStart}>
                    <input
                      id="rule-window-start"
                      type="date"
                      value={form.windowStart}
                      onChange={(e) => set("windowStart", e.target.value)}
                      aria-invalid={invalid("windowStart")}
                      aria-describedby={describedBy("rule-window-start", "windowStart")}
                      className={inputClass}
                    />
                  </Field>
                  <Field label="To" htmlFor="rule-window-end" error={errors.windowEnd}>
                    <input
                      id="rule-window-end"
                      type="date"
                      value={form.windowEnd}
                      onChange={(e) => set("windowEnd", e.target.value)}
                      aria-invalid={invalid("windowEnd")}
                      aria-describedby={describedBy("rule-window-end", "windowEnd")}
                      className={inputClass}
                    />
                  </Field>
                </div>
              )}
            </div>
          </>
        )}

        <div className="md:col-span-2">
          <p id="severity-label" className="text-sm font-medium text-slate-700">
            When a request breaks this rule
          </p>
          <div role="radiogroup" aria-labelledby="severity-label" className="mt-1.5 grid gap-3 sm:grid-cols-2">
            {severityOptions.map((o) => (
              <button
                key={o.value}
                type="button"
                role="radio"
                aria-checked={form.severity === o.value}
                onClick={() => set("severity", o.value)}
                className={`rounded-xl border px-4 py-3 text-left transition-colors ${
                  form.severity === o.value ? "border-brand bg-blue-50" : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <span className="block text-sm font-medium text-slate-800">{o.label}</span>
                <span className="block text-xs text-slate-500">{o.hint}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={submit}
          className="rounded-xl bg-brand px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark"
        >
          {initial ? "Save changes" : "Add rule"}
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
