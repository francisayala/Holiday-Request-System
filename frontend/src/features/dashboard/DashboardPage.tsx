import { Clock, PartyPopper, Plane, UserX } from "lucide-react";
import { Link } from "react-router-dom";
import StatCard from "../../components/ui/StatCard";
import { balances, currentUser, holidays, leaves, MAX_ABSENCE_PERCENT, team } from "../../data/mock";
import { formatShortDate, toISO } from "../../lib/dates";
import MyCalendar from "./MyCalendar";
import PendingRequests from "./PendingRequests";
import QuickActions from "./QuickActions";
import TeamAvailability from "./TeamAvailability";

export default function DashboardPage() {
  const today = toISO(new Date());
  const myLeaves = leaves.filter((l) => l.employee === currentUser.name);
  const myPending = myLeaves.filter((l) => l.status === "pending");
  const nextHoliday = holidays
    .filter((h) => h.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Welcome back, {currentUser.firstName}!</h1>
          <p className="mt-1 text-sm text-slate-500">Here's an overview of your leave status and upcoming plans.</p>
        </div>
        <Link
          to="/my-requests"
          className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark"
        >
          <Plane size={16} aria-hidden="true" />
          Request leave
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Plane}
          tone="blue"
          value={String(balances.vacation.remaining)}
          unit="days"
          label="Vacation balance"
          chip={`+${balances.carryover} days carryover`}
        />
        <StatCard
          icon={Clock}
          tone="green"
          value={String(balances.pto.remaining)}
          unit="days"
          label="PTO balance"
          chip="Available"
        />
        <StatCard
          icon={UserX}
          tone="red"
          value={String(balances.unpaid.remaining)}
          unit="day"
          label="Unpaid leave balance"
        />
        <StatCard
          icon={PartyPopper}
          tone="violet"
          value={nextHoliday ? formatShortDate(nextHoliday.date) : "None"}
          label={nextHoliday ? `Next holiday: ${nextHoliday.name}` : "No upcoming holidays"}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <MyCalendar leaves={myLeaves} holidays={holidays} />
        </div>
        <div className="lg:col-span-2">
          <TeamAvailability team={team} leaves={leaves} maxAbsencePercent={MAX_ABSENCE_PERCENT} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <PendingRequests requests={myPending} />
        </div>
        <div className="lg:col-span-2">
          <QuickActions />
        </div>
      </div>
    </div>
  );
}
