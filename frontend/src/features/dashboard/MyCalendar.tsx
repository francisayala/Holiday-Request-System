import { useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import Card from "../../components/ui/Card";
import { buildMonthGrid, toISO } from "../../lib/dates";
import { holidayStyles, leaveTypeStyles } from "../../lib/leaveStyles";
import type { Holiday, LeaveEntry } from "../../types/leave";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

interface Chip {
  key: string;
  label: string;
  style: string;
  start: string;
  end: string;
  pending: boolean;
}

function chipsFor(date: string, leaves: LeaveEntry[], holidays: Holiday[]): Chip[] {
  const chips: Chip[] = leaves
    .filter((l) => l.status !== "rejected" && l.start <= date && date <= l.end)
    .map((l) => ({
      key: l.id,
      label: leaveTypeStyles[l.type].label,
      style: leaveTypeStyles[l.type].bar,
      start: l.start,
      end: l.end,
      pending: l.status === "pending",
    }));

  holidays
    .filter((h) => h.date === date)
    .forEach((h) =>
      chips.push({
        key: `holiday-${h.date}`,
        label: h.name,
        style: holidayStyles.bar,
        start: h.date,
        end: h.date,
        pending: false,
      }),
    );

  return chips;
}

interface MyCalendarProps {
  leaves: LeaveEntry[];
  holidays: Holiday[];
}

export default function MyCalendar({ leaves, holidays }: MyCalendarProps) {
  const todayISO = toISO(new Date());
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  const cells = useMemo(() => buildMonthGrid(cursor.year, cursor.month), [cursor]);

  const monthLabel = new Date(cursor.year, cursor.month, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const shiftMonth = (delta: number) =>
    setCursor((c) => {
      const d = new Date(c.year, c.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

  const goToToday = () => {
    const now = new Date();
    setCursor({ year: now.getFullYear(), month: now.getMonth() });
  };

  return (
    <Card
      title="My Calendar"
      icon={<CalendarDays size={18} className="text-brand" aria-hidden="true" />}
      action={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="Previous month"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="min-w-32 text-center text-sm font-medium text-slate-700">{monthLabel}</span>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="Next month"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <ChevronRight size={16} />
          </button>
          <button
            type="button"
            onClick={goToToday}
            className="ml-1 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-medium text-brand hover:bg-blue-100"
          >
            Today
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-7 pb-2 text-center text-xs font-medium text-slate-400">
        {WEEKDAYS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200">
        {cells.map((cell, index) => {
          const isToday = cell.date === todayISO;
          const col = index % 7;
          const chips = chipsFor(cell.date, leaves, holidays);

          return (
            <div
              key={cell.date}
              className={`min-h-[78px] py-1 ${cell.inMonth ? "bg-white" : "bg-slate-50"}`}
            >
              <span
                className={`mx-1 mb-1 inline-flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                  isToday
                    ? "bg-brand font-semibold text-white"
                    : cell.inMonth
                      ? "text-slate-700"
                      : "text-slate-300"
                }`}
              >
                {cell.day}
              </span>

              <div className="space-y-0.5">
                {chips.slice(0, 2).map((chip) => {
                  const startsHere = chip.start === cell.date;
                  const endsHere = chip.end === cell.date;
                  const showLabel = startsHere || col === 0;

                  return (
                    <div
                      key={chip.key}
                      title={`${chip.label}${chip.pending ? " (pending)" : ""}`}
                      className={`h-4 truncate px-1.5 text-[10px] font-medium leading-4 ${chip.style} ${
                        startsHere ? "rounded-l-md" : ""
                      } ${endsHere ? "rounded-r-md" : ""} ${chip.pending ? "opacity-60" : ""}`}
                    >
                      {showLabel ? chip.label : "\u00A0"}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-slate-500">
        {Object.values(leaveTypeStyles).map((s) => (
          <li key={s.label} className="flex items-center gap-1.5">
            <span className={`h-2 w-2 rounded-full ${s.dot}`} aria-hidden="true" />
            {s.label}
          </li>
        ))}
        <li className="flex items-center gap-1.5">
          <span className={`h-2 w-2 rounded-full ${holidayStyles.dot}`} aria-hidden="true" />
          {holidayStyles.label}
        </li>
        <li className="text-slate-400">Faded = pending approval</li>
      </ul>
    </Card>
  );
}
