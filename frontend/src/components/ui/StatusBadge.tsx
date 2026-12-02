import type { RequestStatus } from "../../types/leave";
import { statusStyles } from "../../lib/leaveStyles";

export default function StatusBadge({ status }: { status: RequestStatus }) {
  const { label, badge } = statusStyles[status];
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${badge}`}>
      {label}
    </span>
  );
}
