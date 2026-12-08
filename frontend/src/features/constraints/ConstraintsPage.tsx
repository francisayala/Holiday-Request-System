import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Plus, ShieldCheck, Users, X } from "lucide-react";
import Card from "../../components/ui/Card";
import StatCard from "../../components/ui/StatCard";
import { useDirectory } from "../../context/useDirectory";
import { useLeaves } from "../../context/useLeaves";
import { useRules } from "../../context/useRules";
import { holidays } from "../../data/mock";
import { formatRange, toISO } from "../../lib/dates";
import { findViolations } from "../../lib/monitoring";
import { companyLimitPercent, describeRule, scopeLabel } from "../../lib/rules";
import type { ConstraintRule, NewRule, RuleSeverity } from "../../types/leave";
import RuleForm from "./RuleForm";

const MONITOR_DAYS = 60;

function SeverityBadge({ severity, kind }: { severity: RuleSeverity; kind: ConstraintRule["kind"] }) {
  const [label, style] =
    severity === "blocked"
      ? [kind === "blocked-dates" ? "Closed" : "Hard limit", "bg-rose-100 text-rose-800"]
      : [kind === "blocked-dates" ? "Needs approval" : "Manager can override", "bg-amber-100 text-amber-800"];
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${style}`}>{label}</span>;
}

export default function ConstraintsPage() {
  const { rules, addRule, updateRule, toggleRule, deleteRule } = useRules();
  const { leaves } = useLeaves();
  const { activeTeam: team } = useDirectory();
  const [editing, setEditing] = useState<ConstraintRule | "new" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const today = toISO(new Date());
  const violations = useMemo(
    () => findViolations(rules, team, leaves, holidays, today, MONITOR_DAYS),
    [rules, team, leaves, today],
  );

  const activeCount = rules.filter((r) => r.active).length;
  const limit = companyLimitPercent(rules);

  const handleSave = (rule: NewRule) => {
    if (editing === "new") addRule(rule);
    else if (editing) updateRule(editing.id, rule);
    setEditing(null);
    setNotice("Rule saved. It applies to new requests and to every manager decision from now on.");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Constraints &amp; availability</h1>
          <p className="mt-1 text-sm text-slate-500">
            Decide how many people can be away at once and which dates are closed.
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
          Add rule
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
        <RuleForm
          key={editing === "new" ? "new" : editing.id}
          initial={editing === "new" ? null : editing}
          team={team}
          onSave={handleSave}
          onCancel={() => setEditing(null)}
        />
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={ShieldCheck} tone="blue" value={String(activeCount)} label={`Active rules of ${rules.length}`} />
        <StatCard
          icon={Users}
          tone="green"
          value={limit >= 100 ? "None" : `${limit}%`}
          label="Company-wide absence limit"
        />
        <StatCard
          icon={AlertTriangle}
          tone="red"
          value={String(violations.length)}
          label={`Conflicts in the next ${MONITOR_DAYS} days`}
        />
      </div>

      <Card title="Rules">
        {rules.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No rules yet. Without rules, any request with enough balance goes straight to the manager.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs text-slate-400">
                  <th scope="col" className="pb-2 font-medium">Rule</th>
                  <th scope="col" className="pb-2 font-medium">Applies to</th>
                  <th scope="col" className="pb-2 font-medium">What it does</th>
                  <th scope="col" className="pb-2 font-medium">If broken</th>
                  <th scope="col" className="pb-2 font-medium">Active</th>
                  <th scope="col" className="pb-2"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rules.map((rule) => (
                  <tr key={rule.id} className={rule.active ? "" : "text-slate-400"}>
                    <td className="py-3 pr-4 font-medium text-slate-800">{rule.name}</td>
                    <td className="py-3 pr-4 text-slate-600">
                      {rule.kind === "absence-limit" ? scopeLabel(rule.scope) : "Company-wide"}
                    </td>
                    <td className="py-3 pr-4 text-slate-600">{describeRule(rule)}</td>
                    <td className="py-3 pr-4">
                      <SeverityBadge severity={rule.severity} kind={rule.kind} />
                    </td>
                    <td className="py-3 pr-4">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={rule.active}
                        aria-label={`${rule.name} is ${rule.active ? "active" : "off"}`}
                        onClick={() => toggleRule(rule.id)}
                        className={`relative h-6 w-11 rounded-full transition-colors ${
                          rule.active ? "bg-brand" : "bg-slate-300"
                        }`}
                      >
                        <span
                          className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                            rule.active ? "translate-x-5" : ""
                          }`}
                        />
                      </button>
                    </td>
                    <td className="py-3 text-right">
                      {confirmDelete === rule.id ? (
                        <span className="inline-flex items-center gap-2 text-xs">
                          <span className="text-slate-600">Delete this rule?</span>
                          <button
                            type="button"
                            onClick={() => {
                              deleteRule(rule.id);
                              setConfirmDelete(null);
                            }}
                            className="rounded-lg bg-rose-600 px-3 py-1 font-medium text-white hover:bg-rose-700"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(null)}
                            className="rounded-lg border border-slate-200 px-3 py-1 font-medium text-slate-600 hover:bg-slate-50"
                          >
                            Keep
                          </button>
                        </span>
                      ) : (
                        <span className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditing(rule);
                              setNotice(null);
                            }}
                            className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(rule.id)}
                            className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                          >
                            Delete
                          </button>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card
        title="Conflict monitoring"
        icon={<AlertTriangle size={18} className="text-brand" aria-hidden="true" />}
      >
        <p className="mb-4 text-sm text-slate-500">
          Dates in the next {MONITOR_DAYS} days where existing leave, including pending requests, already breaks an
          absence limit.
        </p>
        {violations.length === 0 ? (
          <p className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <CheckCircle2 size={16} aria-hidden="true" />
            No conflicts. Every active limit is respected.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {violations.map((v) => (
              <li
                key={`${v.ruleId}-${v.start}`}
                className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 first:pt-0 last:pb-0"
              >
                <AlertTriangle
                  size={16}
                  className={v.severity === "blocked" ? "text-rose-600" : "text-amber-600"}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-800">{v.ruleName}</p>
                  <p className="text-xs text-slate-500">
                    {formatRange(v.start, v.end)} · {v.peakText}
                  </p>
                </div>
                <SeverityBadge severity={v.severity} kind="absence-limit" />
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
