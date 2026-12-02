import { AlertTriangle, CheckCircle2 } from "lucide-react";
import Avatar from "../../components/ui/Avatar";
import Card from "../../components/ui/Card";
import StatusBadge from "../../components/ui/StatusBadge";
import { awayOn } from "../../lib/availability";
import { parseISO } from "../../lib/dates";
import { leaveTypeStyles } from "../../lib/leaveStyles";
import { isWorkingDay } from "../../lib/workdays";
import type { Holiday, LeaveEntry, TeamMember } from "../../types/leave";

interface DayDetailsProps {
  date: string;
  members: TeamMember[];
  leaves: LeaveEntry[];
  holidays: Holiday[];
  maxAbsencePercent: number;
}

export default function DayDetails({ date, members, leaves, holidays, maxAbsencePercent }: DayDetailsProps) {
  const title = parseISO(date).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const holiday = holidays.find((h) => h.date === date);

  if (!isWorkingDay(date, holidays)) {
    return (
      <Card title={title}>
        <p className="text-sm text-slate-500">
          {holiday ? `${holiday.name} is a public holiday.` : "This is a weekend."} Nobody is expected to work,
          so availability isn't counted.
        </p>
      </Card>
    );
  }

  if (members.length === 0) {
    return (
      <Card title={title}>
        <p className="text-sm text-slate-500">No team members match these filters.</p>
      </Card>
    );
  }

  const away = awayOn(date, members, leaves);
  const awayNames = new Set(away.map((a) => a.member.name));
  const available = members.filter((m) => !awayNames.has(m.name));
  const awayPercent = Math.round((away.length / members.length) * 100);
  const exceeded = awayPercent > maxAbsencePercent;

  return (
    <Card title={title}>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div>
          <p className="text-2xl font-semibold text-slate-900">
            {away.length} of {members.length} away
          </p>
          <p className="text-sm text-slate-500">
            {awayPercent}% away, {100 - awayPercent}% available
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium ${
            exceeded ? "bg-rose-50 text-rose-800" : "bg-emerald-50 text-emerald-800"
          }`}
        >
          {exceeded ? (
            <AlertTriangle size={16} aria-hidden="true" />
          ) : (
            <CheckCircle2 size={16} aria-hidden="true" />
          )}
          {exceeded
            ? `Above the ${maxAbsencePercent}% limit. New requests for this day need a manager override.`
            : `Within the ${maxAbsencePercent}% limit.`}
        </span>
      </div>

      <div className="mt-5 grid gap-6 md:grid-cols-2">
        <div>
          <h3 className="mb-2 text-xs font-medium text-slate-400">Away</h3>
          {away.length === 0 ? (
            <p className="text-sm text-slate-500">Everyone shown is available.</p>
          ) : (
            <ul className="space-y-2.5">
              {away.map(({ member, leave }) => (
                <li key={member.name} className="flex items-center gap-3">
                  <Avatar name={member.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-800">{member.name}</p>
                    <p className="truncate text-xs text-slate-500">
                      {member.role} · {leaveTypeStyles[leave.type].label}
                    </p>
                  </div>
                  <StatusBadge status={leave.status} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h3 className="mb-2 text-xs font-medium text-slate-400">Available</h3>
          {available.length === 0 ? (
            <p className="text-sm text-rose-600">Nobody is available. Check who covers critical work.</p>
          ) : (
            <ul className="space-y-2.5">
              {available.map((member) => (
                <li key={member.name} className="flex items-center gap-3">
                  <Avatar name={member.name} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-800">{member.name}</p>
                    <p className="truncate text-xs text-slate-500">{member.role}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Card>
  );
}
