import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AlertTriangle, CalendarClock, CheckCircle2, Lightbulb, XCircle } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Card from "../../components/ui/Card";
import { useLeaves } from "../../context/useLeaves";
import {
  balances,
  currentUser,
  holidays,
  MAX_ABSENCE_PERCENT,
  restrictedPeriods,
  team,
} from "../../data/mock";
import { summarizeBalance } from "../../lib/balances";
import { formatRange, toISO } from "../../lib/dates";
import { pluralDays } from "../../lib/format";
import { leaveTypeStyles } from "../../lib/leaveStyles";
import { evaluateRequest, suggestAlternatives } from "../../lib/requestChecks";
import type { CheckStatus, DateRange, EvaluationContext } from "../../lib/requestChecks";
import type { LeaveType } from "../../types/leave";
import RangeCalendar from "./RangeCalendar";

const TYPES: LeaveType[] = ["vacation", "pto", "unpaid"];

function isLeaveType(value: string | null): value is LeaveType {
  return value === "vacation" || value === "pto" || value === "unpaid";
}

const checkIcon: Record<CheckStatus, { icon: LucideIcon; style: string }> = {
  passed: { icon: CheckCircle2, style: "text-emerald-600" },
  warning: { icon: AlertTriangle, style: "text-amber-600" },
  blocked: { icon: XCircle, style: "text-rose-600" },
};

export default function RequestLeavePage() {
  const { leaves, addRequest } = useLeaves();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const typeParam = params.get("type");

  const [type, setType] = useState<LeaveType>(isLeaveType(typeParam) ? typeParam : "vacation");
  const [range, setRange] = useState<{ start: string | null; end: string | null }>({
    start: null,
    end: null,
  });
  const [picking, setPicking] = useState(false);
  const [note, setNote] = useState("");
  const [view, setView] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  const today = toISO(new Date());
  const me = team.find((m) => m.name === currentUser.name) ?? team[0];
  const balance = summarizeBalance(type, balances, leaves, currentUser.name, holidays);

  const context = useMemo<EvaluationContext>(
    () => ({
      employee: me,
      team,
      leaves,
      holidays,
      restrictedPeriods,
      maxAbsencePercent: MAX_ABSENCE_PERCENT,
      availableDays: balance.available,
    }),
    [me, leaves, balance.available],
  );

  const selection = useMemo<DateRange | null>(
    () => (range.start && range.end ? { start: range.start, end: range.end } : null),
    [range.start, range.end],
  );

  const evaluation = useMemo(
    () => (selection ? evaluateRequest(selection, context) : null),
    [selection, context],
  );

  const alternatives = useMemo(
    () =>
      selection && evaluation && (evaluation.blocked || evaluation.flagged)
        ? suggestAlternatives(selection, context, today)
        : [],
    [selection, evaluation, context, today],
  );

  const shiftMonth = (delta: number) =>
    setView((v) => {
      const d = new Date(v.year, v.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

  const handleSelect = (date: string) => {
    if (picking && range.start && date >= range.start) {
      setRange({ start: range.start, end: date });
      setPicking(false);
    } else {
      setRange({ start: date, end: date });
      setPicking(true);
    }
  };

  const applyAlternative = (alt: DateRange) => {
    setRange({ start: alt.start, end: alt.end });
    setPicking(false);
    const d = new Date(`${alt.start}T00:00:00`);
    setView({ year: d.getFullYear(), month: d.getMonth() });
  };

  const clear = () => {
    setRange({ start: null, end: null });
    setPicking(false);
  };

  const canSubmit = Boolean(evaluation && !evaluation.blocked && evaluation.workingDays > 0);

  const submit = () => {
    if (!evaluation || evaluation.blocked || evaluation.workingDays === 0) return;
    if (!range.start || !range.end) return;
    addRequest({ type, start: range.start, end: range.end, note: note.trim() });
    navigate("/my-leave", { state: { submitted: true, flagged: evaluation.flagged } });
  };

  const afterApproval = evaluation ? balance.available - evaluation.workingDays : balance.available;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Request leave</h1>
        <p className="mt-1 text-sm text-slate-500">
          {picking
            ? "Now pick the last day, or keep this single day."
            : "Pick the first day of your leave. You'll see team conflicts as you choose."}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <Card
            title="Select dates"
            icon={<CalendarClock size={18} className="text-brand" aria-hidden="true" />}
            action={
              selection ? (
                <button
                  type="button"
                  onClick={clear}
                  className="text-xs font-medium text-brand hover:underline"
                >
                  Clear dates
                </button>
              ) : null
            }
          >
            <RangeCalendar
              year={view.year}
              month={view.month}
              onMonthChange={shiftMonth}
              start={range.start}
              end={range.end}
              onSelect={handleSelect}
              leaves={leaves}
              holidays={holidays}
              employee={currentUser.name}
              teamSize={team.length}
              maxAbsencePercent={MAX_ABSENCE_PERCENT}
              minDate={today}
            />
          </Card>

          {alternatives.length > 0 && (
            <Card
              title="Alternative dates"
              icon={<Lightbulb size={18} className="text-amber-500" aria-hidden="true" />}
            >
              <p className="mb-3 text-sm text-slate-500">
                Same number of working days, with no conflicts. Pick one to use it.
              </p>
              <ul className="space-y-2">
                {alternatives.map((alt) => (
                  <li key={alt.start}>
                    <button
                      type="button"
                      onClick={() => applyAlternative(alt)}
                      className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-left text-sm font-medium text-slate-700 transition-colors hover:border-brand hover:bg-blue-50"
                    >
                      {formatRange(alt.start, alt.end)}
                      <span className="text-xs font-normal text-emerald-600">No conflicts</span>
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>

        <div className="lg:col-span-2">
          <Card title="Request details">
            <div role="radiogroup" aria-label="Leave type" className="grid grid-cols-3 gap-2">
              {TYPES.map((t) => {
                const style = leaveTypeStyles[t];
                const summary = summarizeBalance(t, balances, leaves, currentUser.name, holidays);
                const active = t === type;
                return (
                  <button
                    key={t}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setType(t)}
                    className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${
                      active ? "border-brand bg-blue-50" : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <span className="flex items-center gap-1.5 text-sm font-medium text-slate-800">
                      <span className={`h-2 w-2 rounded-full ${style.dot}`} aria-hidden="true" />
                      {style.label}
                    </span>
                    <span className="text-xs text-slate-500">{summary.available} left</span>
                  </button>
                );
              })}
            </div>

            <dl className="mt-5 space-y-2 rounded-xl bg-slate-50 px-4 py-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Selected</dt>
                <dd className="text-right font-medium text-slate-800">
                  {selection ? formatRange(selection.start, selection.end) : "No dates yet"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Working days</dt>
                <dd className="font-medium text-slate-800">{evaluation ? evaluation.workingDays : "-"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Available now</dt>
                <dd className="font-medium text-slate-800">{pluralDays(balance.available)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Available after approval</dt>
                <dd className={`font-medium ${afterApproval < 0 ? "text-rose-600" : "text-slate-800"}`}>
                  {pluralDays(afterApproval)}
                </dd>
              </div>
            </dl>

            <label htmlFor="leave-note" className="mt-5 block text-sm font-medium text-slate-700">
              Note <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <textarea
              id="leave-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder="Add context for your manager"
              className="mt-1.5 w-full resize-none rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-700 placeholder:text-slate-400"
            />

            {evaluation && (
              <ul className="mt-5 space-y-3" aria-label="Request checks">
                {evaluation.checks.map((check) => {
                  const { icon: Icon, style } = checkIcon[check.status];
                  return (
                    <li key={check.id} className="flex items-start gap-2.5">
                      <Icon size={18} className={`mt-px shrink-0 ${style}`} aria-hidden="true" />
                      <div>
                        <p className="text-sm font-medium text-slate-800">{check.label}</p>
                        <p className="text-xs text-slate-500">{check.detail}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            {evaluation && !evaluation.blocked && evaluation.flagged && (
              <p className="mt-4 rounded-xl bg-amber-50 px-3.5 py-3 text-xs text-amber-800">
                This request goes past a team limit. You can still send it, and your manager will see the
                conflict before deciding.
              </p>
            )}

            <button
              type="button"
              onClick={submit}
              disabled={!canSubmit}
              className="mt-5 w-full rounded-xl bg-brand px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
            >
              {evaluation && evaluation.workingDays > 0
                ? `Request ${pluralDays(evaluation.workingDays)}`
                : "Request leave"}
            </button>
            {!selection && <p className="mt-2 text-center text-xs text-slate-400">Select dates to continue.</p>}
            {evaluation?.blocked && (
              <p className="mt-2 text-center text-xs text-rose-600">Fix the items marked in red to send this request.</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
