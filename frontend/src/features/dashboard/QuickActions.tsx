import { CalendarPlus, Clock, Users, Wallet, Zap } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import Card from "../../components/ui/Card";

interface QuickAction {
  to: string;
  label: string;
  icon: LucideIcon;
  style: string;
}

const actions: QuickAction[] = [
  { to: "/request-leave?type=vacation", label: "Request vacation", icon: CalendarPlus, style: "bg-blue-50 text-blue-700 hover:bg-blue-100" },
  { to: "/request-leave?type=pto", label: "Request PTO", icon: Clock, style: "bg-emerald-50 text-emerald-700 hover:bg-emerald-100" },
  { to: "/my-leave", label: "View my balance", icon: Wallet, style: "bg-violet-50 text-violet-700 hover:bg-violet-100" },
  { to: "/calendar", label: "Team calendar", icon: Users, style: "bg-slate-100 text-slate-700 hover:bg-slate-200" },
];

export default function QuickActions() {
  return (
    <Card title="Quick Actions" icon={<Zap size={18} className="text-brand" aria-hidden="true" />}>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {actions.map(({ to, label, icon: Icon, style }) => (
          <Link
            key={label}
            to={to}
            className={`flex items-center gap-2.5 rounded-xl px-4 py-3.5 text-sm font-medium transition-colors ${style}`}
          >
            <Icon size={18} aria-hidden="true" />
            {label}
          </Link>
        ))}
      </div>
    </Card>
  );
}
