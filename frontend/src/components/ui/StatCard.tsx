import type { LucideIcon } from "lucide-react";

type Tone = "blue" | "green" | "red" | "violet";

const tones: Record<Tone, string> = {
  blue: "bg-blue-100 text-blue-600",
  green: "bg-emerald-100 text-emerald-600",
  red: "bg-rose-100 text-rose-600",
  violet: "bg-violet-100 text-violet-600",
};

interface StatCardProps {
  icon: LucideIcon;
  tone: Tone;
  value: string;
  unit?: string;
  label: string;
  chip?: string;
}

export default function StatCard({ icon: Icon, tone, value, unit, label, chip }: StatCardProps) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm">
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}>
        <Icon size={22} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-2xl font-semibold leading-tight text-slate-900">
          {value}
          {unit && <span className="ml-1 text-base font-medium text-slate-600">{unit}</span>}
        </p>
        <p className="truncate text-xs text-slate-500">{label}</p>
        {chip && (
          <span className="mt-1.5 inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
            {chip}
          </span>
        )}
      </div>
    </div>
  );
}
