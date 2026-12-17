import { useState } from "react";
import { Link } from "react-router-dom";
import { Clock, UserCheck, UserMinus, Users } from "lucide-react";
import Card from "../../components/ui/Card";
import StatCard from "../../components/ui/StatCard";
import { useDirectory } from "../../context/useDirectory";
import { useLeaves } from "../../context/useLeaves";
import { useRules } from "../../context/useRules";
import { currentUser, holidays } from "../../data/mock";
import { summarizeBalance } from "../../lib/balances";
import { periodDays, shiftAnchor } from "../../lib/calendarPeriod";
import { awayOn } from "../../lib/availability";
import { formatRange, toISO } from "../../lib/dates";
import { companyLimitPercent } from "../../lib/rules";
import { coverageByPosition, memberStatus, upcomingAbsences, weekAvailability } from "../../lib/teamOverview";
import { isWorkingDay } from "../../lib/workdays";
import MemberCard from "./MemberCard";
import PositionCoverage from "./PositionCoverage";
import UpcomingAbsences from "./UpcomingAbsences";
import WeekAvailability from "./WeekAvailability";

const UPCOMING_DAYS = 30;

export default function TeamOverviewPage() {
  const { leaves } = useLeaves();
  const { rules } = useRules();
  const { activeTeam, balancesFor } = useDirectory();
  const today = toISO(new Date());

  const [department, setDepartment] = useState("all");
  const [anchor, setAnchor] = useState(today);

  const departments = [...new Set(activeTeam.map((e) => e.department))].sort();
  // If the selected department disappears (for example everyone in it becomes inactive), show everyone.
  const filter = departments.includes(department) ? department : "all";
  const members = activeTeam
    .filter((e) => filter === "all" || e.department === filter)
    .sort((a, b) => a.name.localeCompare(b.name));

  const limit = companyLimitPercent(rules);
  const working = isWorkingDay(today, holidays);
  const awayNow = working ? awayOn(today, members, leaves).length : 0;
  const awayPercent = members.length === 0 ? 0 : Math.round((awayNow / members.length) * 100);

  const names = new Set(members.map((m) => m.name));
  const awaitingDecision = leaves.filter(
    (l) => names.has(l.employee) && l.employee !== currentUser.name && l.status === "pending",
  ).length;

  const weekDays = periodDays("week", anchor);
  const week = weekAvailability(weekDays, members, leaves, holidays);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Team overview</h1>
          <p className="mt-1 text-sm text-slate-500">
            Who is here today, who is away soon and which positions are covered.
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor="overview-department" className="text-xs font-medium text-slate-500">
              Department
            </label>
            <select
              id="overview-department"
              value={filter}
              onChange={(e) => setDepartment(e.target.value)}
              className="mt-1 block rounded-xl border border-slate-200 bg-white py-2 pl-3 pr-8 text-sm text-slate-700"
            >
              <option value="all">All departments</option>
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <Link
            to="/calendar"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Team calendar
          </Link>
          <Link
            to="/approvals"
            className="rounded-xl bg-brand px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-dark"
          >
            Approvals{awaitingDecision > 0 ? ` (${awaitingDecision})` : ""}
          </Link>
        </div>
      </div>

      {members.length === 0 ? (
        <Card>
          <p className="py-10 text-center text-sm text-slate-500">
            There are no active team members. Add or reactivate someone from the Employees screen.
          </p>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={Users}
              tone="blue"
              value={String(members.length)}
              label={filter === "all" ? "People on the team" : `People in ${filter}`}
            />
            <StatCard
              icon={UserMinus}
              tone="red"
              value={working ? String(awayNow) : "-"}
              label={working ? "Away today" : "Today is not a working day"}
            />
            <StatCard
              icon={UserCheck}
              tone="green"
              value={working ? `${100 - awayPercent}%` : "-"}
              label="Team available today"
              chip={working && awayPercent > limit ? `Above the ${limit}% limit` : undefined}
            />
            <StatCard
              icon={Clock}
              tone="violet"
              value={String(awaitingDecision)}
              label="Requests awaiting a decision"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <WeekAvailability
                days={week}
                today={today}
                limit={limit}
                label={formatRange(weekDays[0], weekDays[weekDays.length - 1])}
                onPrevious={() => setAnchor((a) => shiftAnchor("week", a, -1))}
                onNext={() => setAnchor((a) => shiftAnchor("week", a, 1))}
                onToday={() => setAnchor(today)}
              />
            </div>
            <div className="lg:col-span-2">
              <PositionCoverage coverage={coverageByPosition(members, leaves, today, holidays)} rules={rules} />
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <Card title="People">
                <ul className="grid gap-4 sm:grid-cols-2">
                  {members.map((m) => {
                    const vacation = summarizeBalance("vacation", balancesFor(m.name), leaves, m.name, holidays);
                    return (
                      <MemberCard
                        key={m.id}
                        member={m}
                        status={memberStatus(m.name, today, leaves)}
                        vacationLeft={vacation.available}
                        vacationTotal={vacation.total}
                        pending={leaves.filter((l) => l.employee === m.name && l.status === "pending").length}
                      />
                    );
                  })}
                </ul>
              </Card>
            </div>
            <div className="lg:col-span-2">
              <UpcomingAbsences
                absences={upcomingAbsences(members, leaves, today, UPCOMING_DAYS)}
                holidays={holidays}
                horizonDays={UPCOMING_DAYS}
                limit={6}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
