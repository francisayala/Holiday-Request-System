import { useState } from "react";
import Card from "../../components/ui/Card";
import Field, { inputClass } from "../../components/ui/FormField";
import { emptyPolicyForm, policyToForm, toPolicy, validatePolicyForm } from "../../lib/directoryForms";
import type { PolicyFormErrors, PolicyFormState } from "../../lib/directoryForms";
import type { LeavePolicy } from "../../types/directory";

interface PolicyFormProps {
  /** The policy being edited, or null to create one. */
  initial: LeavePolicy | null;
  policies: LeavePolicy[];
  /** People holding this position, to warn that the change reaches them. */
  affected: number;
  onSave: (policy: LeavePolicy) => void;
  onCancel: () => void;
}

const dayFields = [
  { key: "vacation", label: "Vacation days per year", id: "policy-vacation" },
  { key: "pto", label: "PTO days per year", id: "policy-pto" },
  { key: "unpaid", label: "Unpaid days per year", id: "policy-unpaid" },
] as const;

export default function PolicyForm({ initial, policies, affected, onSave, onCancel }: PolicyFormProps) {
  const [form, setForm] = useState<PolicyFormState>(initial ? policyToForm(initial) : emptyPolicyForm);
  const [errors, setErrors] = useState<PolicyFormErrors>({});

  const set = <K extends keyof PolicyFormState>(key: K, value: PolicyFormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));
  const invalid = (key: keyof PolicyFormState) => (errors[key] ? true : undefined);
  const describedBy = (id: string, key: keyof PolicyFormState) => (errors[key] ? `${id}-error` : undefined);

  const submit = () => {
    const found = validatePolicyForm(form, policies, initial?.position ?? null);
    setErrors(found);
    if (Object.keys(found).length === 0) onSave(toPolicy(form));
  };

  return (
    <Card title={initial ? `Edit ${initial.position} policy` : "New policy"}>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="md:col-span-2">
          <Field
            label="Position"
            htmlFor="policy-position"
            error={errors.position}
            hint={initial ? "The position name can't be changed because rules and employees use it." : undefined}
          >
            <input
              id="policy-position"
              type="text"
              value={form.position}
              readOnly={initial !== null}
              onChange={(e) => set("position", e.target.value)}
              aria-invalid={invalid("position")}
              aria-describedby={describedBy("policy-position", "position")}
              placeholder="Support Lead"
              className={`${inputClass} read-only:bg-slate-50 read-only:text-slate-500`}
            />
          </Field>
        </div>

        {dayFields.map((f) => (
          <Field key={f.key} label={f.label} htmlFor={f.id} error={errors[f.key]}>
            <input
              id={f.id}
              type="number"
              min={0}
              max={365}
              value={form[f.key]}
              onChange={(e) => set(f.key, e.target.value)}
              aria-invalid={invalid(f.key)}
              aria-describedby={describedBy(f.id, f.key)}
              className={inputClass}
            />
          </Field>
        ))}
      </div>

      {initial && affected > 0 && (
        <p className="mt-5 rounded-xl bg-amber-50 px-3.5 py-3 text-xs text-amber-800">
          This changes the yearly allowance of {affected} {affected === 1 ? "person" : "people"} right away. Days
          already used stay the same.
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={submit}
          className="rounded-xl bg-brand px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark"
        >
          {initial ? "Save changes" : "Add policy"}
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
