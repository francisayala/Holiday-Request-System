import { awayOn } from "../../lib/availability";
import { formatRange, parseISO } from "../../lib/dates";
import { leaveTypeStyles } from "../../lib/leaveStyles";
import { isWorkingDay } from "../../lib/workdays";
import type { Holiday, LeaveEntry, TeamMember } from "../../types/leave";
import Avatar from "../../components/ui/Avatar";

interface TeamGridProps {
  days: string[];
  members: TeamMember[];
  leaves: LeaveEntry[];
  holidays: Holiday[];
  today: string;
  selected: string | null;
  onSelect: (date: string) => void;
  maxAbsencePercent: number;
  /** Narrow columns (month view): no text inside the bars. */
  compact: boolean;
}

export default function TeamGrid({
  days,
  members,
  leaves,
  holidays,
  today,
  selected,
  onSelect,
  maxAbsencePercent,
  compact,
}: TeamGridProps) {
  const colWidth = compact ? "min-w-8" : "min-w-24";

  const columnTint = (day: string) => {
    if (day === selected) return "bg-blue-50";
    if (holidays.some((h) => h.date === day)) return "bg-orange-50";
    const weekday = parseISO(day).getDay();
    if (weekday === 0 || weekday === 6) return "bg-slate-50";
    return "bg-white";
  };

  const leaveFor = (name: string, day: string) =>
    leaves.find((l) => l.employee === name && l.status !== "rejected" && l.start <= day && day <= l.end);

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-separate border-spacing-0 text-sm">
        <thead>
          <tr>
            <th
              scope="col"
              className="sticky left-0 z-10 min-w-44 border-b border-slate-200 bg-white pb-2 pl-1 text-left text-xs font-medium text-slate-400"
            >
              Employee
            </th>
            {days.map((day) => {
              const date = parseISO(day);
              const holiday = holidays.find((h) => h.date === day);
              const isToday = day === today;
              return (
                <th
                  key={day}
                  scope="col"
                  className={`border-b border-slate-200 p-0 font-normal ${colWidth} ${columnTint(day)}`}
                >
                  <button
                    type="button"
                    onClick={() => onSelect(day)}
                    aria-pressed={day === selected}
                    aria-label={`${date.toLocaleDateString("en-US", {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                    })}${holiday ? `, ${holiday.name}` : ""}`}
                    title={holiday?.name}
                    className="flex w-full flex-col items-center gap-0.5 py-1.5 hover:bg-slate-100"
                  >
                    <span className="text-[10px] uppercase text-slate-400">
                      {date.toLocaleDateString("en-US", { weekday: compact ? "narrow" : "short" })}
                    </span>
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                        isToday ? "bg-brand font-semibold text-white" : "text-slate-700"
                      }`}
                    >
                      {date.getDate()}
                    </span>
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>

        <tbody>
          {members.map((member) => (
            <tr key={member.name}>
              <th
                scope="row"
                className="sticky left-0 z-10 min-w-44 border-b border-slate-100 bg-white py-2 pl-1 pr-3 text-left font-normal"
              >
                <div className="flex items-center gap-2.5">
                  <Avatar name={member.name} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-800">{member.name}</p>
                    <p className="truncate text-xs text-slate-500">{member.role}</p>
                  </div>
                </div>
              </th>
              {days.map((day) => {
                const leave = leaveFor(member.name, day);
                const style = leave ? leaveTypeStyles[leave.type] : null;
                const pending = leave?.status === "pending";
                return (
                  <td key={day} className={`h-12 border-b border-slate-100 p-0 ${columnTint(day)}`}>
                    {leave && style && (
                      <div
                        title={`${member.name}: ${style.label}${pending ? " (pending)" : ""}, ${formatRange(leave.start, leave.end)}`}
                        className={`flex h-7 items-center truncate px-1.5 text-[11px] font-medium ${style.bar} ${
                          leave.start === day ? "ml-1 rounded-l-md" : ""
                        } ${leave.end === day ? "mr-1 rounded-r-md" : ""} ${pending ? "opacity-60" : ""}`}
                      >
                        {!compact && (leave.start === day || day === days[0]) ? style.label : null}
                      </div>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>

        <tfoot>
          <tr>
            <th
              scope="row"
              className="sticky left-0 z-10 min-w-44 bg-white py-3 pl-1 pr-3 text-left font-normal"
            >
              <p className="text-sm font-semibold text-slate-800">Team away</p>
              <p className="text-xs text-slate-500">of {members.length} shown</p>
            </th>
            {days.map((day) => {
              const working = isWorkingDay(day, holidays);
              const away = working ? awayOn(day, members, leaves).length : 0;
              const percent = members.length === 0 ? 0 : Math.round((away / members.length) * 100);
              const over = percent > maxAbsencePercent;
              return (
                <td key={day} className={`p-1 text-center ${columnTint(day)}`}>
                  <div
                    title={working ? `${away} of ${members.length} away (${percent}%)` : "Non-working day"}
                    className={`rounded-md py-1 text-xs ${
                      over
                        ? "bg-rose-100 font-semibold text-rose-700"
                        : away > 0
                          ? "bg-amber-100 text-amber-700"
                          : ""
                    }`}
                  >
                    {away > 0 ? (compact ? away : `${away}/${members.length}`) : "\u00A0"}
                  </div>
                </td>
              );
            })}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
