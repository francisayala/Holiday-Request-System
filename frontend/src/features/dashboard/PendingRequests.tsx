import { Clock } from "lucide-react";
import { Link } from "react-router-dom";
import Card from "../../components/ui/Card";
import StatusBadge from "../../components/ui/StatusBadge";
import { formatRange } from "../../lib/dates";
import { leaveTypeStyles } from "../../lib/leaveStyles";
import type { LeaveEntry } from "../../types/leave";

export default function PendingRequests({ requests }: { requests: LeaveEntry[] }) {
  return (
    <Card
      title="Pending Requests"
      icon={<Clock size={18} className="text-brand" aria-hidden="true" />}
      action={
        <Link to="/my-requests" className="text-xs font-medium text-brand hover:underline">
          View all
        </Link>
      }
    >
      {requests.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-500">
          No pending requests. Use Request Leave when you're ready to plan time off.
        </p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {requests.map((r) => {
            const style = leaveTypeStyles[r.type];
            return (
              <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3 first:pt-0 last:pb-0">
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${style.dot}`} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-800">{style.label}</p>
                  <p className="text-xs text-slate-500">{formatRange(r.start, r.end)}</p>
                </div>
                <StatusBadge status={r.status} />
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
