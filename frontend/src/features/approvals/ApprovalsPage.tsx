import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Clock, X } from "lucide-react";
import Avatar from "../../components/ui/Avatar";
import Card from "../../components/ui/Card";
import StatCard from "../../components/ui/StatCard";
import StatusBadge from "../../components/ui/StatusBadge";
import { useDirectory } from "../../context/useDirectory";
import { useLeaves } from "../../context/useLeaves";
import { useRules } from "../../context/useRules";
import { currentUser, holidays } from "../../data/mock";
import { formatRange } from "../../lib/dates";
import { leaveTypeStyles } from "../../lib/leaveStyles";
import { reviewRequest } from "../../lib/review";
import type { Review, ReviewEnvironment } from "../../lib/review";
import { countWorkingDays } from "../../lib/workdays";
import type { DecisionOutcome, LeaveEntry, RequestStatus } from "../../types/leave";
import RequestDetail from "./RequestDetail";

type Filter = RequestStatus | "all";

const filters: { value: Filter; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "all", label: "All" },
];

interface Notice {
  text: string;
  tone: "success" | "error";
}

function ConflictBadge({ review }: { review: Review | undefined }) {
  if (!review) return <span className="text-slate-300">-</span>;
  const { blocked, flagged } = review.evaluation;
  const [label, style] = blocked
    ? ["Blocked", "bg-rose-100 text-rose-800"]
    : flagged
      ? ["Conflict", "bg-amber-100 text-amber-800"]
      : ["Clear", "bg-emerald-100 text-emerald-800"];
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${style}`}>{label}</span>;
}

export default function ApprovalsPage() {
  const { leaves, decideRequest } = useLeaves();
  const { rules } = useRules();
  const { activeTeam: team, balancesFor } = useDirectory();
  const environment = useMemo<ReviewEnvironment>(
    () => ({
      team,
      holidays,
      rules,
      balances: Object.fromEntries(team.map((m) => [m.name, balancesFor(m.name)])),
    }),
    [team, rules, balancesFor],
  );
  const [filter, setFilter] = useState<Filter>("pending");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  // Your own requests never show up here: nobody approves their own leave.
  const requests = useMemo(() => {
    const active = new Set(team.map((m) => m.name));
    return leaves.filter((l) => l.employee !== currentUser.name && active.has(l.employee));
  }, [leaves, team]);

  const reviews = useMemo(() => {
    const map = new Map<string, Review>();
    for (const request of requests) {
      if (request.status !== "pending") continue;
      const review = reviewRequest(request, leaves, environment);
      if (review) map.set(request.id, review);
    }
    return map;
  }, [requests, leaves, environment]);

  const pendingCount = requests.filter((l) => l.status === "pending").length;
  const approvedCount = requests.filter((l) => l.status === "approved").length;
  const attentionCount = [...reviews.values()].filter(
    (r) => r.evaluation.blocked || r.evaluation.flagged,
  ).length;

  const visible = requests
    .filter((l) => filter === "all" || l.status === filter)
    .sort((a, b) => (filter === "pending" ? a.start.localeCompare(b.start) : b.start.localeCompare(a.start)));

  const selected = visible.find((l) => l.id === selectedId) ?? visible[0] ?? null;

  const countFor = (value: Filter) =>
    value === "all" ? requests.length : requests.filter((l) => l.status === value).length;

  const handleDecide = (request: LeaveEntry, outcome: DecisionOutcome, note: string, override: boolean) => {
    if (outcome === "approved") {
      // Validate again with the latest data before approving.
      const fresh = reviewRequest(request, leaves, environment);
      if (!fresh || fresh.evaluation.blocked) {
        setNotice({ text: "This request can no longer be approved. A rule changed since it was sent.", tone: "error" });
        return;
      }
      if (fresh.evaluation.flagged && !override) return;
    }
    decideRequest(request.id, outcome, note, override);
    setNotice({
      text: `${outcome === "approved" ? "Approved" : "Rejected"} ${request.employee}'s ${leaveTypeStyles[
        request.type
      ].label.toLowerCase()} request${override ? " with an override" : ""}.`,
      tone: "success",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Approvals</h1>
        <p className="mt-1 text-sm text-slate-500">
          Review your team's requests. Every decision re-checks the rules with the latest data.
        </p>
      </div>

      {notice && (
        <div
          role="status"
          className={`flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm ${
            notice.tone === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-rose-200 bg-rose-50 text-rose-900"
          }`}
        >
          <p className="flex-1">{notice.text}</p>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss message"
            className="rounded-md p-0.5 hover:bg-black/5"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Clock} tone="blue" value={String(pendingCount)} label="Pending requests" />
        <StatCard icon={CheckCircle2} tone="green" value={String(approvedCount)} label="Approved" />
        <StatCard
          icon={AlertTriangle}
          tone="red"
          value={String(attentionCount)}
          label="Pending with conflicts"
          chip={attentionCount > 0 ? "Need your attention" : undefined}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <Card>
            <div role="tablist" aria-label="Filter by status" className="mb-4 flex flex-wrap gap-2">
              {filters.map((f) => (
                <button
                  key={f.value}
                  type="button"
                  role="tab"
                  aria-selected={filter === f.value}
                  onClick={() => setFilter(f.value)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    filter === f.value ? "bg-brand text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {f.label} ({countFor(f.value)})
                </button>
              ))}
            </div>

            {visible.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">
                {filter === "pending"
                  ? "You're all caught up. No requests are waiting for a decision."
                  : "No requests with this status."}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs text-slate-400">
                      <th scope="col" className="pb-2 font-medium">Employee</th>
                      <th scope="col" className="pb-2 font-medium">Type</th>
                      <th scope="col" className="pb-2 font-medium">Dates</th>
                      <th scope="col" className="pb-2 font-medium">Days</th>
                      <th scope="col" className="pb-2 font-medium">Checks</th>
                      <th scope="col" className="pb-2 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((l) => {
                      const style = leaveTypeStyles[l.type];
                      const isSelected = l.id === selected?.id;
                      return (
                        <tr
                          key={l.id}
                          onClick={() => setSelectedId(l.id)}
                          className={`cursor-pointer border-b border-slate-100 last:border-0 ${
                            isSelected ? "bg-blue-50" : "hover:bg-slate-50"
                          }`}
                        >
                          <td className="py-3 pl-2 pr-3">
                            <button
                              type="button"
                              onClick={() => setSelectedId(l.id)}
                              aria-pressed={isSelected}
                              className="flex items-center gap-2.5 text-left"
                            >
                              <Avatar name={l.employee} size="sm" />
                              <span className="font-medium text-slate-800">{l.employee}</span>
                            </button>
                          </td>
                          <td className="py-3 pr-3">
                            <span className="flex items-center gap-2 text-slate-700">
                              <span className={`h-2 w-2 rounded-full ${style.dot}`} aria-hidden="true" />
                              {style.label}
                            </span>
                          </td>
                          <td className="py-3 pr-3 text-slate-600">{formatRange(l.start, l.end)}</td>
                          <td className="py-3 pr-3 text-slate-600">
                            {countWorkingDays(l.start, l.end, holidays)}
                          </td>
                          <td className="py-3 pr-3">
                            <ConflictBadge review={reviews.get(l.id)} />
                          </td>
                          <td className="py-3 pr-2">
                            <StatusBadge status={l.status} />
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
            <RequestDetail
              key={selected.id}
              request={selected}
              member={team.find((m) => m.name === selected.employee)}
              review={reviews.get(selected.id) ?? null}
              workingDays={countWorkingDays(selected.start, selected.end, holidays)}
              onDecide={(outcome, note, override) => handleDecide(selected, outcome, note, override)}
            />
          ) : (
            <Card title="Request details">
              <p className="py-6 text-center text-sm text-slate-500">Select a request to see its details.</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
