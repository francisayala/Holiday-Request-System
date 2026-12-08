import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Card from "../../components/ui/Card";
import { useDirectory } from "../../context/useDirectory";
import { useLeaves } from "../../context/useLeaves";
import { useRules } from "../../context/useRules";
import { holidays } from "../../data/mock";
import { periodDays, shiftAnchor } from "../../lib/calendarPeriod";
import type { CalendarView } from "../../lib/calendarPeriod";
import { formatRange, parseISO, toISO } from "../../lib/dates";
import { holidayStyles, leaveTypeStyles } from "../../lib/leaveStyles";
import { companyLimitPercent } from "../../lib/rules";
import DayDetails from "./DayDetails";
import TeamGrid from "./TeamGrid";

const views: { value: CalendarView; label: string }[] = [
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

const selectClass =
  "mt-1 block rounded-xl border border-slate-200 bg-white py-2 pl-3 pr-8 text-sm text-slate-700";

export default function TeamCalendarPage() {
  const { leaves } = useLeaves();
  const { rules } = useRules();
  const { activeTeam: team } = useDirectory();
  const departments = [...new Set(team.map((m) => m.department))];
  const roles = [...new Set(team.map((m) => m.role))];
  const limit = companyLimitPercent(rules);
  const today = toISO(new Date());

  const [view, setView] = useState<CalendarView>("month");
  const [anchor, setAnchor] = useState(today);
  const [selected, setSelected] = useState<string | null>(null);
  const [department, setDepartment] = useState("all");
  const [role, setRole] = useState("all");

  const days = periodDays(view, anchor);
  const members = team.filter(
    (m) => (department === "all" || m.department === department) && (role === "all" || m.role === role),
  );

  const defaultDate = days.includes(today) ? today : null;
  const activeDate = selected && days.includes(selected) ? selected : defaultDate;

  const periodLabel =
    view === "month"
      ? parseISO(anchor).toLocaleDateString("en-US", { month: "long", year: "numeric" })
      : formatRange(days[0], days[days.length - 1]);

  const filtersActive = department !== "all" || role !== "all";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Team calendar</h1>
        <p className="mt-1 text-sm text-slate-500">
          See who is away and how much of the team is left. Select a day for the details.
        </p>
      </div>

      <Card>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label htmlFor="filter-department" className="text-xs font-medium text-slate-500">
                Department
              </label>
              <select
                id="filter-department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className={selectClass}
              >
                <option value="all">All departments</option>
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="filter-role" className="text-xs font-medium text-slate-500">
                Position
              </label>
              <select
                id="filter-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className={selectClass}
              >
                <option value="all">All positions</option>
                {roles.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            {filtersActive && (
              <button
                type="button"
                onClick={() => {
                  setDepartment("all");
                  setRole("all");
                }}
                className="pb-2.5 text-xs font-medium text-brand hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div role="radiogroup" aria-label="Calendar view" className="flex rounded-xl bg-slate-100 p-1">
              {views.map((v) => (
                <button
                  key={v.value}
                  type="button"
                  role="radio"
                  aria-checked={view === v.value}
                  onClick={() => setView(v.value)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    view === v.value ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setAnchor((a) => shiftAnchor(view, a, -1))}
                aria-label={view === "month" ? "Previous month" : "Previous week"}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <ChevronLeft size={18} />
              </button>
              <span className="min-w-40 text-center text-sm font-medium text-slate-700">{periodLabel}</span>
              <button
                type="button"
                onClick={() => setAnchor((a) => shiftAnchor(view, a, 1))}
                aria-label={view === "month" ? "Next month" : "Next week"}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <ChevronRight size={18} />
              </button>
              <button
                type="button"
                onClick={() => setAnchor(today)}
                className="ml-1 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-medium text-brand hover:bg-blue-100"
              >
                Today
              </button>
            </div>
          </div>
        </div>

        {members.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500">
            No team members match these filters. Clear a filter to see the team again.
          </p>
        ) : (
          <TeamGrid
            days={days}
            members={members}
            leaves={leaves}
            holidays={holidays}
            today={today}
            selected={activeDate}
            onSelect={setSelected}
            maxAbsencePercent={limit}
            compact={view === "month"}
          />
        )}

        <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-slate-500">
          {Object.values(leaveTypeStyles).map((s) => (
            <li key={s.label} className="flex items-center gap-1.5">
              <span className={`h-2 w-2 rounded-full ${s.dot}`} aria-hidden="true" />
              {s.label}
            </li>
          ))}
          <li className="flex items-center gap-1.5">
            <span className={`h-2 w-2 rounded-full ${holidayStyles.dot}`} aria-hidden="true" />
            Public holiday
          </li>
          <li className="text-slate-400">Faded bar = pending approval</li>
          <li className="text-rose-600">Red count = above the {limit}% limit</li>
        </ul>
      </Card>

      {activeDate && (
        <DayDetails
          date={activeDate}
          members={members}
          leaves={leaves}
          holidays={holidays}
          maxAbsencePercent={limit}
        />
      )}
    </div>
  );
}
