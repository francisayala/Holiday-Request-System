import { AlertTriangle, CheckCircle2, Users } from "lucide-react";
import { Link } from "react-router-dom";
import Avatar from "../../components/ui/Avatar";
import Card from "../../components/ui/Card";
import { formatRange, toISO } from "../../lib/dates";
import { leaveTypeStyles } from "../../lib/leaveStyles";
import { peakAbsencePercent } from "../../lib/availability";
import type { LeaveEntry, TeamMember } from "../../types/leave";

interface TeamAvailabilityProps {
  team: TeamMember[];
  leaves: LeaveEntry[];
  maxAbsencePercent: number;
}

export default function TeamAvailability({ team, leaves, maxAbsencePercent }: TeamAvailabilityProps) {
  const now = new Date();
  const today = toISO(now);
  const names = new Set(team.map((m) => m.name));
  const peak = peakAbsencePercent(
    leaves.filter((l) => names.has(l.employee)),
    team.length,
    now,
    30,
  );
  const withinLimit = peak <= maxAbsencePercent;

  return (
    <Card
      title="Team Availability"
      icon={<Users size={18} className="text-brand" aria-hidden="true" />}
      action={
        <Link to="/calendar" className="text-xs font-medium text-brand hover:underline">
          View team calendar
        </Link>
      }
    >
      <ul className="space-y-3">
        {team.map((member) => {
          const next = leaves
            .filter((l) => l.employee === member.name && l.status !== "rejected" && l.end >= today)
            .sort((a, b) => a.start.localeCompare(b.start))[0];

          return (
            <li key={member.name} className="flex items-center gap-3">
              <Avatar name={member.name} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-800">{member.name}</p>
                <p className="truncate text-xs text-slate-500">{member.role}</p>
              </div>
              {next ? (
                <span
                  className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-medium ${leaveTypeStyles[next.type].pill}`}
                >
                  {formatRange(next.start, next.end).replace(/, \d{4}$/, "")}
                </span>
              ) : (
                <span className="shrink-0 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
                  Available
                </span>
              )}
            </li>
          );
        })}
      </ul>

      <div
        className={`mt-4 flex items-start gap-2.5 rounded-xl px-3.5 py-3 text-xs ${
          withinLimit ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"
        }`}
      >
        {withinLimit ? (
          <CheckCircle2 size={16} className="mt-px shrink-0" aria-hidden="true" />
        ) : (
          <AlertTriangle size={16} className="mt-px shrink-0" aria-hidden="true" />
        )}
        <p>
          <strong className="font-semibold">Up to {peak}% of the team</strong> is away on the busiest day in the
          next 30 days.{" "}
          {withinLimit
            ? `Within the allowed limit (${maxAbsencePercent}%).`
            : `Above the allowed limit (${maxAbsencePercent}%).`}
        </p>
      </div>
    </Card>
  );
}
