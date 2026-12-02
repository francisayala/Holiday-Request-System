import type { LeaveType, RequestStatus } from "../types/leave";

export const leaveTypeStyles: Record<
  LeaveType,
  { label: string; bar: string; dot: string; pill: string }
> = {
  vacation: {
    label: "Vacation",
    bar: "bg-blue-200 text-blue-900",
    dot: "bg-blue-500",
    pill: "bg-blue-100 text-blue-800",
  },
  pto: {
    label: "PTO",
    bar: "bg-emerald-200 text-emerald-900",
    dot: "bg-emerald-500",
    pill: "bg-emerald-100 text-emerald-800",
  },
  unpaid: {
    label: "Unpaid leave",
    bar: "bg-violet-200 text-violet-900",
    dot: "bg-violet-500",
    pill: "bg-violet-100 text-violet-800",
  },
};

export const holidayStyles = {
  label: "Holiday",
  bar: "bg-orange-200 text-orange-900",
  dot: "bg-orange-500",
};

export const statusStyles: Record<RequestStatus, { label: string; badge: string }> = {
  pending: { label: "Pending", badge: "bg-amber-100 text-amber-800" },
  approved: { label: "Approved", badge: "bg-emerald-100 text-emerald-800" },
  rejected: { label: "Rejected", badge: "bg-red-100 text-red-800" },
};
