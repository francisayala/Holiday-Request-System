import { Clock, PartyPopper, Plane, UserX } from "lucide-react";
import { Link } from "react-router-dom";
import StatCard from "../../components/ui/StatCard";
import { useDirectory } from "../../context/useDirectory";
import { useLeaves } from "../../context/useLeaves";
import { useRules } from "../../context/useRules";
import { carryoverDays, currentUser, holidays } from "../../data/mock";
import { summarizeBalance } from "../../lib/balances";
import { formatShortDate, toISO } from "../../lib/dates";
import { companyLimitPercent } from "../../lib/rules";
import MyCalendar from "./MyCalendar";
import PendingRequests from "./PendingRequests";
import QuickActions from "./QuickActions";
import TeamAvailability from "./TeamAvailability";

export default function DashboardPage() {
  const { leaves, cancelRequest } = useLeaves();
  const { rules } = useRules();
  const { activeTeam, balancesFor } = useDirectory();
  const balances = balancesFor(currentUser.name);
  const today = toISO(new Date());

  const myLeaves = leaves.filter((l) => l.employee === currentUser.name);
  const myPending = myLeaves.filter((l) => l.status === "pending");
  const nextHoliday = holidays
    .filter((h) => h.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))[0];

  const vacation = summarizeBalance("vacation", balances, leaves, currentUser.name, holidays);
  const pto = summarizeBalance("pto", balances, leaves, currentUser.name, holidays);
  const unpaid = summarizeBalance("unpaid", balances, leaves, currentUser.name, holidays);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Welcome back, {currentUser.firstName}!</h1>
          <p className="mt-1 text-sm text-slate-500">Here's an overview of your leave status and upcoming plans.</p>
        </div>
        <Link
          to="/request-leave"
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
          value={String(vacation.available)}
          unit={vacation.available === 1 ? "day" : "days"}
          label="Vacation balance"
          chip={`+${carryoverDays} days carryover`}
        />
        <StatCard
          icon={Clock}
          tone="green"
          value={String(pto.available)}
          unit={pto.available === 1 ? "day" : "days"}
          label="PTO balance"
          chip={pto.pending > 0 ? `${pto.pending} pending` : "Available"}
        />
        <StatCard
          icon={UserX}
          tone="red"
          value={String(unpaid.available)}
          unit={unpaid.available === 1 ? "day" : "days"}
          label="Unpaid leave balance"
          chip={unpaid.pending > 0 ? `${unpaid.pending} pending` : undefined}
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
          <TeamAvailability team={activeTeam} leaves={leaves} maxAbsencePercent={companyLimitPercent(rules)} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <PendingRequests requests={myPending} onCancel={cancelRequest} />
        </div>
        <div className="lg:col-span-2">
          <QuickActions />
        </div>
      </div>
    </div>
  );
}
