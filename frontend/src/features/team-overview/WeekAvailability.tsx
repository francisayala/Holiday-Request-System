import { CalendarRange, ChevronLeft, ChevronRight } from "lucide-react";
import Card from "../../components/ui/Card";
import { parseISO } from "../../lib/dates";
import type { DayAvailability } from "../../lib/teamOverview";

interface WeekAvailabilityProps {
  days: DayAvailability[];
  today: string;
  /** Company-wide limit in percent. Days above it turn red. */
  limit: number;
  label: string;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
}

export default function WeekAvailability({ days, today, limit, label, onPrevious, onNext, onToday }: WeekAvailabilityProps) {
  return (
    <Card
      title="Availability this week"
      icon={<CalendarRange size={18} className="text-brand" aria-hidden="true" />}
      action={
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onPrevious}
            aria-label="Previous week"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="min-w-36 text-center text-xs font-medium text-slate-700">{label}</span>
          <button
            type="button"
            onClick={onNext}
            aria-label="Next week"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <ChevronRight size={16} />
          </button>
          <button
            type="button"
            onClick={onToday}
            className="ml-1 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-medium text-brand hover:bg-blue-100"
          >
            Today
          </button>
        </div>
      }
    >
      <ul className="grid grid-cols-7 gap-2">
        {days.map((d) => {
          const date = parseISO(d.date);
          const isToday = d.date === today;
          const over = d.percent > limit;
          const tone = over ? "bg-rose-500" : d.away > 0 ? "bg-amber-400" : "bg-emerald-400";

          return (
            <li
              key={d.date}
              className={`flex flex-col items-center rounded-xl border px-1 py-3 text-center ${
                isToday ? "border-brand bg-blue-50" : "border-slate-200/70"
              } ${d.working ? "" : "bg-slate-50"}`}
            >
              <span className="text-[10px] uppercase text-slate-400">
                {date.toLocaleDateString("en-US", { weekday: "short" })}
              </span>
              <span className={`text-sm font-semibold ${isToday ? "text-brand" : "text-slate-800"}`}>
                {date.getDate()}
              </span>

              {d.working ? (
                <>
                  <div
                    className="mt-3 flex h-16 w-3 items-end overflow-hidden rounded-full bg-slate-100"
                    role="img"
                    aria-label={`${d.away} of ${d.total} away, ${d.percent}%`}
                  >
                    <div className={`w-full ${tone}`} style={{ height: `${d.percent}%` }} />
                  </div>
                  <span className={`mt-2 text-xs font-medium ${over ? "text-rose-600" : "text-slate-700"}`}>
                    {d.away}/{d.total}
                  </span>
                  <span className="text-[10px] text-slate-400">away</span>
                </>
              ) : (
                <span className="mt-3 text-[10px] leading-tight text-slate-400">
                  {d.holiday ?? "Weekend"}
                </span>
              )}
            </li>
          );
        })}
      </ul>

      <p className="mt-4 text-xs text-slate-500">
        Bars show the share of the team away. <span className="font-medium text-rose-600">Red</span> means above the{" "}
        {limit}% limit. Pending requests count as away.
      </p>
    </Card>
  );
}
