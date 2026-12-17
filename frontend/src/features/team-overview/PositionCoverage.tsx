import { ShieldAlert } from "lucide-react";
import Card from "../../components/ui/Card";
import { formatShortDate } from "../../lib/dates";
import { describeRule } from "../../lib/rules";
import type { PositionCoverage as Coverage } from "../../lib/teamOverview";
import type { ConstraintRule } from "../../types/leave";

interface PositionCoverageProps {
  coverage: Coverage[];
  rules: ConstraintRule[];
}

export default function PositionCoverage({ coverage, rules }: PositionCoverageProps) {
  const ruleFor = (role: string) =>
    rules.find((r) => r.active && r.kind === "absence-limit" && r.scope.kind === "position" && r.scope.value === role);

  return (
    <Card title="Coverage by position" icon={<ShieldAlert size={18} className="text-brand" aria-hidden="true" />}>
      {coverage.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-500">No positions to show.</p>
      ) : (
        <ul className="space-y-4">
          {coverage.map((c) => {
            const available = c.headcount - c.away.length;
            const nobody = c.headcount > 0 && available === 0;
            const rule = ruleFor(c.role);
            const percent = c.headcount === 0 ? 0 : Math.round((available / c.headcount) * 100);

            return (
              <li key={c.role}>
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-sm font-medium text-slate-800">{c.role}</p>
                  <p className={`text-xs ${nobody ? "font-semibold text-rose-600" : "text-slate-500"}`}>
                    {nobody ? "No one available today" : `${available} of ${c.headcount} available today`}
                  </p>
                </div>
                <div
                  className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100"
                  role="img"
                  aria-label={`${available} of ${c.headcount} ${c.role} available`}
                >
                  <div
                    className={`h-full rounded-full ${nobody ? "bg-rose-500" : "bg-emerald-500"}`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <p className="mt-1.5 text-xs text-slate-500">
                  {c.away.length > 0 && <>Away: {c.away.map((m) => m.name).join(", ")}. </>}
                  {c.next ? `Next absence starts ${formatShortDate(c.next.start)}.` : "No absences coming up."}
                </p>
                {rule && <p className="text-xs text-slate-400">Rule: {describeRule(rule).toLowerCase()}.</p>}
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
