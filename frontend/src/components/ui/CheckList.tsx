import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Check, CheckStatus } from "../../lib/requestChecks";

const icons: Record<CheckStatus, { icon: LucideIcon; style: string }> = {
  passed: { icon: CheckCircle2, style: "text-emerald-600" },
  warning: { icon: AlertTriangle, style: "text-amber-600" },
  blocked: { icon: XCircle, style: "text-rose-600" },
};

export default function CheckList({ checks }: { checks: Check[] }) {
  return (
    <ul className="space-y-3" aria-label="Request checks">
      {checks.map((check) => {
        const { icon: Icon, style } = icons[check.status];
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
  );
}
