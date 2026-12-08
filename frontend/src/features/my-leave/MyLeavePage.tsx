import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { CheckCircle2, Clock, Plane, UserX, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Card from "../../components/ui/Card";
import StatusBadge from "../../components/ui/StatusBadge";
import { useDirectory } from "../../context/useDirectory";
import { useLeaves } from "../../context/useLeaves";
import { currentUser, holidays } from "../../data/mock";
import { summarizeBalance } from "../../lib/balances";
import type { BalanceSummary } from "../../lib/balances";
import { formatRange, toISO } from "../../lib/dates";
import { pluralDays } from "../../lib/format";
import { leaveTypeStyles } from "../../lib/leaveStyles";
import { countWorkingDays } from "../../lib/workdays";
import type { LeaveType, RequestStatus } from "../../types/leave";

interface SubmittedState {
  submitted?: boolean;
  flagged?: boolean;
}

const balanceCards: { type: LeaveType; icon: LucideIcon; tone: string; bar: string }[] = [
  { type: "vacation", icon: Plane, tone: "bg-blue-100 text-blue-600", bar: "bg-blue-500" },
  { type: "pto", icon: Clock, tone: "bg-emerald-100 text-emerald-600", bar: "bg-emerald-500" },
  { type: "unpaid", icon: UserX, tone: "bg-violet-100 text-violet-600", bar: "bg-violet-500" },
];

function BalanceCard({
  type,
  icon: Icon,
  tone,
  bar,
  summary,
}: {
  type: LeaveType;
  icon: LucideIcon;
  tone: string;
  bar: string;
  summary: BalanceSummary;
}) {
  const used = summary.total - summary.remaining;
  const usedPercent = summary.total === 0 ? 0 : Math.round((used / summary.total) * 100);

  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}>
          <Icon size={20} aria-hidden="true" />
        </span>
        <p className="text-sm font-medium text-slate-600">{leaveTypeStyles[type].label}</p>
      </div>
      <p className="mt-4 text-2xl font-semibold text-slate-900">
        {summary.available}
        <span className="ml-1 text-base font-medium text-slate-600">
          {summary.available === 1 ? "day" : "days"} available
        </span>
      </p>
      <div
        className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"
        role="img"
        aria-label={`${used} of ${summary.total} days used`}
      >
        <div className={`h-full rounded-full ${bar}`} style={{ width: `${usedPercent}%` }} />
      </div>
      <p className="mt-2 text-xs text-slate-500">
        {used} of {summary.total} used
        {summary.pending > 0 && ` · ${pluralDays(summary.pending)} pending`}
      </p>
    </div>
  );
}

type Filter = "all" | RequestStatus;

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

export default function MyLeavePage() {
  const { leaves, cancelRequest } = useLeaves();
  const { balancesFor } = useDirectory();
  const balances = balancesFor(currentUser.name);
  const location = useLocation();
  const [filter, setFilter] = useState<Filter>("all");
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const submitted = location.state as SubmittedState | null;
  const today = toISO(new Date());

  const mine = leaves.filter((l) => l.employee === currentUser.name);
  const upcoming = mine
    .filter((l) => l.status !== "rejected" && l.end >= today)
    .sort((a, b) => a.start.localeCompare(b.start))
    .slice(0, 5);
  const history = mine
    .filter((l) => filter === "all" || l.status === filter)
    .sort((a, b) => b.start.localeCompare(a.start));

  const countFor = (value: Filter) =>
    value === "all" ? mine.length : mine.filter((l) => l.status === value).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">My leave</h1>
          <p className="mt-1 text-sm text-slate-500">Your balances, upcoming time off and request history.</p>
        </div>
        <Link
          to="/request-leave"
          className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark"
        >
          <Plane size={16} aria-hidden="true" />
          Request leave
        </Link>
      </div>

      {submitted?.submitted && !bannerDismissed && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          <CheckCircle2 size={18} className="mt-px shrink-0" aria-hidden="true" />
          <p className="flex-1">
            {submitted.flagged
              ? "Request sent. It goes past a team limit, so your manager will review it with the conflict flagged."
              : "Request sent. Your manager will review it soon."}
          </p>
          <button
            type="button"
            onClick={() => setBannerDismissed(true)}
            aria-label="Dismiss message"
            className="rounded-md p-0.5 text-emerald-700 hover:bg-emerald-100"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {balanceCards.map((card) => (
          <BalanceCard
            key={card.type}
            {...card}
            summary={summarizeBalance(card.type, balances, leaves, currentUser.name, holidays)}
          />
        ))}
      </div>

      <Card title="Upcoming leave">
        {upcoming.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            Nothing booked yet. Use Request leave to plan your next break.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {upcoming.map((l) => {
              const style = leaveTypeStyles[l.type];
              return (
                <li key={l.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 first:pt-0 last:pb-0">
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${style.dot}`} aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-800">{style.label}</p>
                    <p className="text-xs text-slate-500">{formatRange(l.start, l.end)}</p>
                  </div>
                  <span className="text-xs text-slate-500">
                    {pluralDays(countWorkingDays(l.start, l.end, holidays))}
                  </span>
                  <StatusBadge status={l.status} />
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Card title="Request history">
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

        {history.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">No requests with this status.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs text-slate-400">
                  <th scope="col" className="pb-2 font-medium">Type</th>
                  <th scope="col" className="pb-2 font-medium">Period</th>
                  <th scope="col" className="pb-2 font-medium">Days</th>
                  <th scope="col" className="pb-2 font-medium">Note</th>
                  <th scope="col" className="pb-2 font-medium">Status</th>
                  <th scope="col" className="pb-2"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.map((l) => {
                  const style = leaveTypeStyles[l.type];
                  return (
                    <tr key={l.id}>
                      <td className="py-3 pr-4">
                        <span className="flex items-center gap-2 font-medium text-slate-800">
                          <span className={`h-2 w-2 rounded-full ${style.dot}`} aria-hidden="true" />
                          {style.label}
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-slate-600">{formatRange(l.start, l.end)}</td>
                      <td className="py-3 pr-4 text-slate-600">
                        {countWorkingDays(l.start, l.end, holidays)}
                      </td>
                      <td className="py-3 pr-4 text-slate-500">{l.note ?? "-"}</td>
                      <td className="py-3 pr-4">
                        <StatusBadge status={l.status} />
                      </td>
                      <td className="py-3 text-right">
                        {l.status === "pending" && (
                          <button
                            type="button"
                            onClick={() => cancelRequest(l.id)}
                            className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                          >
                            Cancel
                          </button>
                        )}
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
  );
}
