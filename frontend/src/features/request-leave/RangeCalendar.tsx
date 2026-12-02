import { useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buildMonthGrid, isWeekend, parseISO } from "../../lib/dates";
import type { Holiday, LeaveEntry } from "../../types/leave";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

interface RangeCalendarProps {
  year: number;
  month: number;
  onMonthChange: (delta: number) => void;
  start: string | null;
  end: string | null;
  onSelect: (date: string) => void;
  leaves: LeaveEntry[];
  holidays: Holiday[];
  employee: string;
  teamSize: number;
  maxAbsencePercent: number;
  minDate: string;
}

export default function RangeCalendar({
  year,
  month,
  onMonthChange,
  start,
  end,
  onSelect,
  leaves,
  holidays,
  employee,
  teamSize,
  maxAbsencePercent,
  minDate,
}: RangeCalendarProps) {
  const cells = useMemo(() => buildMonthGrid(year, month), [year, month]);
  const monthLabel = new Date(year, month, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const awayOn = (date: string) =>
    new Set(
      leaves
        .filter((l) => l.employee !== employee && l.status !== "rejected" && l.start <= date && date <= l.end)
        .map((l) => l.employee),
    ).size;

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => onMonthChange(-1)}
          aria-label="Previous month"
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
        >
          <ChevronLeft size={18} />
        </button>
        <span className="text-sm font-semibold text-slate-800">{monthLabel}</span>
        <button
          type="button"
          onClick={() => onMonthChange(1)}
          aria-label="Next month"
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="grid grid-cols-7 pb-1 text-center text-xs font-medium text-slate-400">
        {WEEKDAYS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-y-1">
        {cells.map((cell) => {
          if (!cell.inMonth) return <div key={cell.date} className="h-14" />;

          const holiday = holidays.find((h) => h.date === cell.date);
          const disabled = cell.date < minDate;
          const nonWorking = isWeekend(cell.date) || Boolean(holiday);
          const away = nonWorking ? 0 : awayOn(cell.date);
          const wouldExceed = Math.round(((away + 1) / teamSize) * 100) > maxAbsencePercent;

          const isStart = cell.date === start;
          const isEnd = cell.date === end;
          const selected = isStart || isEnd;
          const inRange = start !== null && end !== null && cell.date > start && cell.date < end;

          const shape = `${isStart ? "rounded-l-xl" : ""} ${isEnd ? "rounded-r-xl" : ""}`;
          const tone = selected
            ? "bg-brand text-white"
            : inRange
              ? "bg-blue-100 text-blue-900"
              : disabled
                ? "cursor-not-allowed text-slate-300"
                : nonWorking
                  ? "bg-slate-50 text-slate-400 hover:bg-slate-100"
                  : "text-slate-700 hover:bg-slate-100";

          const spoken = parseISO(cell.date).toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          });
          const label = `${spoken}${holiday ? `, ${holiday.name}` : ""}${
            away > 0 ? `, ${away} ${away === 1 ? "teammate" : "teammates"} away` : ""
          }`;

          return (
            <button
              key={cell.date}
              type="button"
              disabled={disabled}
              aria-label={label}
              aria-pressed={selected}
              onClick={() => onSelect(cell.date)}
              className={`flex h-14 flex-col items-center justify-center gap-0.5 text-sm transition-colors ${shape} ${tone}`}
            >
              <span className={selected ? "font-semibold" : "font-medium"}>{cell.day}</span>
              {holiday ? (
                <span className={`text-[10px] ${selected ? "text-white/80" : "text-orange-600"}`}>Holiday</span>
              ) : away > 0 && !disabled ? (
                <span
                  className={`text-[10px] ${
                    selected
                      ? "text-white/80"
                      : wouldExceed
                        ? "font-semibold text-rose-600"
                        : "text-amber-600"
                  }`}
                >
                  {away} away
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <p className="mt-4 text-xs text-slate-500">
        <span className="text-amber-600">Amber</span> shows teammates already on leave.{" "}
        <span className="font-semibold text-rose-600">Red</span> means your request would push the team
        past the {maxAbsencePercent}% limit that day.
      </p>
    </div>
  );
}
