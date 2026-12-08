import { useState } from "react";
import { CheckCircle2, Plus, X } from "lucide-react";
import Card from "../../components/ui/Card";
import { useDirectory } from "../../context/useDirectory";
import type { LeavePolicy } from "../../types/directory";
import PolicyForm from "./PolicyForm";

export default function PoliciesPage() {
  const { employees, policies, addPolicy, updatePolicy, deletePolicy } = useDirectory();
  const [editing, setEditing] = useState<LeavePolicy | "new" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const holders = (position: string) => employees.filter((e) => e.role === position).length;

  const handleSave = (policy: LeavePolicy) => {
    if (editing === "new") {
      addPolicy(policy);
      setNotice(`The ${policy.position} policy was added. You can now assign it to employees.`);
    } else if (editing) {
      updatePolicy(editing.position, policy);
      setNotice(`The ${policy.position} policy was updated. Balances changed for everyone in that position.`);
    }
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Leave policies</h1>
          <p className="mt-1 text-sm text-slate-500">
            How many days each position gets per year. Employees take the policy of their position.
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
          Add policy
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
        <PolicyForm
          key={editing === "new" ? "new" : editing.position}
          initial={editing === "new" ? null : editing}
          policies={policies}
          affected={editing === "new" ? 0 : holders(editing.position)}
          onSave={handleSave}
          onCancel={() => setEditing(null)}
        />
      )}

      <Card title="Policies by position">
        {policies.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No policies yet. Add one so employees in that position get a yearly allowance.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs text-slate-400">
                  <th scope="col" className="pb-2 font-medium">Position</th>
                  <th scope="col" className="pb-2 font-medium">Vacation</th>
                  <th scope="col" className="pb-2 font-medium">PTO</th>
                  <th scope="col" className="pb-2 font-medium">Unpaid</th>
                  <th scope="col" className="pb-2 font-medium">Employees</th>
                  <th scope="col" className="pb-2"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {policies.map((p) => {
                  const count = holders(p.position);
                  return (
                    <tr key={p.position}>
                      <td className="py-3 pr-4 font-medium text-slate-800">{p.position}</td>
                      <td className="py-3 pr-4 text-slate-600">{p.vacation} days</td>
                      <td className="py-3 pr-4 text-slate-600">{p.pto} days</td>
                      <td className="py-3 pr-4 text-slate-600">{p.unpaid} days</td>
                      <td className="py-3 pr-4 text-slate-600">{count}</td>
                      <td className="py-3 text-right">
                        {confirmDelete === p.position ? (
                          <span className="inline-flex items-center gap-2 text-xs">
                            <span className="text-slate-600">Delete this policy?</span>
                            <button
                              type="button"
                              onClick={() => {
                                deletePolicy(p.position);
                                setConfirmDelete(null);
                                setNotice(`The ${p.position} policy was deleted.`);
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
                                setEditing(p);
                                setNotice(null);
                              }}
                              className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              disabled={count > 0}
                              title={
                                count > 0
                                  ? `${count} ${count === 1 ? "employee holds" : "employees hold"} this position. Move them first.`
                                  : undefined
                              }
                              onClick={() => setConfirmDelete(p.position)}
                              className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50 disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-transparent"
                            >
                              Delete
                            </button>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-4 text-xs text-slate-400">
          A change applies right away to everyone in that position and keeps the days they already used. Start dates
          for a policy and carryover rules arrive with the backend. A position with people in it can't be deleted.
        </p>
      </Card>
    </div>
  );
}
