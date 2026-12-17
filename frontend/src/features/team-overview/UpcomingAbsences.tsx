import { Plane } from "lucide-react";
import Avatar from "../../components/ui/Avatar";
import Card from "../../components/ui/Card";
import StatusBadge from "../../components/ui/StatusBadge";
import { formatRange } from "../../lib/dates";
import { pluralDays } from "../../lib/format";
import { leaveTypeStyles } from "../../lib/leaveStyles";
import { countWorkingDays } from "../../lib/workdays";
import type { Holiday, LeaveEntry } from "../../types/leave";

interface UpcomingAbsencesProps {
  absences: LeaveEntry[];
  holidays: Holiday[];
  horizonDays: number;
  /** Cap for the list; the rest is summarised. */
  limit: number;
}

export default function UpcomingAbsences({ absences, holidays, horizonDays, limit }: UpcomingAbsencesProps) {
  const shown = absences.slice(0, limit);
  const hidden = absences.length - shown.length;

  return (
    <Card title="Upcoming absences" icon={<Plane size={18} className="text-brand" aria-hidden="true" />}>
      <p className="mb-4 text-xs text-slate-500">Happening now or in the next {horizonDays} days.</p>
      {shown.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-500">Nobody is away in this period.</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {shown.map((l) => {
            const style = leaveTypeStyles[l.type];
            return (
              <li key={l.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <Avatar name={l.employee} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-800">{l.employee}</p>
                  <p className="flex items-center gap-1.5 truncate text-xs text-slate-500">
                    <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${style.dot}`} aria-hidden="true" />
                    {style.label}, {formatRange(l.start, l.end)} ·{" "}
                    {pluralDays(countWorkingDays(l.start, l.end, holidays))}
                  </p>
                </div>
                <StatusBadge status={l.status} />
              </li>
            );
          })}
        </ul>
      )}
      {hidden > 0 && <p className="mt-3 text-xs text-slate-400">and {hidden} more. See the team calendar for all of them.</p>}
    </Card>
  );
}
