import { NavLink } from "react-router-dom";
import {
  CalendarDays,
  CalendarPlus,
  ClipboardCheck,
  ClipboardList,
  FileText,
  LayoutDashboard,
  LogOut,
  Plane,
  Settings,
  ShieldCheck,
  TrendingUp,
  UserCog,
  Users,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Avatar from "../ui/Avatar";
import { currentUser } from "../../data/mock";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

// Later this list will be filtered by the user's role (Employee, Manager, HR, Admin).
const navItems: NavItem[] = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/my-leave", label: "My Leave", icon: ClipboardList },
  { to: "/request-leave", label: "Request Leave", icon: CalendarPlus },
  { to: "/calendar", label: "Team Calendar", icon: CalendarDays },
  { to: "/approvals", label: "Approvals", icon: ClipboardCheck },
  { to: "/constraints", label: "Constraints", icon: ShieldCheck },
  { to: "/team", label: "Team Overview", icon: Users },
  { to: "/employees", label: "Employees", icon: UserCog },
  { to: "/policies", label: "Policies", icon: FileText },
  { to: "/reports", label: "Reports", icon: TrendingUp },
  { to: "/settings", label: "Settings", icon: Settings },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col bg-sidebar text-slate-300 transition-transform motion-reduce:transition-none lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-6">
          <div className="flex items-center gap-2.5 text-white">
            <Plane size={24} className="text-teal-400" aria-hidden="true" />
            <span className="text-lg font-semibold tracking-tight">LeaveFlow</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-lg p-1 text-slate-400 hover:text-white lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <nav aria-label="Main" className="flex-1 space-y-1 px-3">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-brand text-white"
                    : "text-slate-300 hover:bg-sidebar-hover hover:text-white"
                }`
              }
            >
              <Icon size={18} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="space-y-1 border-t border-white/10 p-3">
          <div className="flex items-center gap-3 rounded-xl px-3 py-2">
            <Avatar name={currentUser.name} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white">{currentUser.name}</p>
              <p className="text-xs text-slate-400">{currentUser.role}</p>
            </div>
          </div>
          <button
            type="button"
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-sidebar-hover hover:text-white"
          >
            <LogOut size={18} aria-hidden="true" />
            Log out
          </button>
        </div>
      </aside>
    </>
  );
}
