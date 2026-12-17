import Avatar from "../../components/ui/Avatar";
import { formatRange, formatShortDate } from "../../lib/dates";
import { leaveTypeStyles } from "../../lib/leaveStyles";
import type { MemberStatus } from "../../lib/teamOverview";
import type { Employee } from "../../types/directory";

interface MemberCardProps {
  member: Employee;
  status: MemberStatus;
  vacationLeft: number;
  vacationTotal: number;
  pending: number;
}

export default function MemberCard({ member, status, vacationLeft, vacationTotal, pending }: MemberCardProps) {
  return (
    <li className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <Avatar name={member.name} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-900">{member.name}</p>
          <p className="truncate text-xs text-slate-500">
            {member.role} · {member.department}
          </p>
        </div>
      </div>

      <div className="mt-3">
        {status.kind === "away" ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
            <span className={`h-1.5 w-1.5 rounded-full ${leaveTypeStyles[status.leave.type].dot}`} aria-hidden="true" />
            Away until {formatShortDate(status.leave.end)}
            {status.leave.status === "pending" && " (pending)"}
          </span>
        ) : (
          <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
            Available
          </span>
        )}
      </div>

      <p className="mt-2 min-h-8 text-xs text-slate-500">
        {status.kind === "away" && `${leaveTypeStyles[status.leave.type].label}, ${formatRange(status.leave.start, status.leave.end)}`}
        {status.kind === "upcoming" &&
          `Next: ${leaveTypeStyles[status.leave.type].label}, ${formatRange(status.leave.start, status.leave.end)}${
            status.leave.status === "pending" ? " (pending)" : ""
          }`}
        {status.kind === "available" && "No leave planned."}
      </p>

      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
        <span>
          <span className="font-medium text-slate-800">{vacationLeft}</span> of {vacationTotal} vacation days left
        </span>
        {pending > 0 && (
          <span className="rounded-full bg-amber-50 px-2 py-0.5 font-medium text-amber-700">{pending} pending</span>
        )}
      </div>
    </li>
  );
}
