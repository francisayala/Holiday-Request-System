import { useState } from "react";
import { UserCheck } from "lucide-react";
import Avatar from "../../components/ui/Avatar";
import Card from "../../components/ui/Card";
import CheckList from "../../components/ui/CheckList";
import StatusBadge from "../../components/ui/StatusBadge";
import { formatRange } from "../../lib/dates";
import { pluralDays } from "../../lib/format";
import { leaveTypeStyles } from "../../lib/leaveStyles";
import type { Review } from "../../lib/review";
import type { DecisionOutcome, LeaveEntry, TeamMember } from "../../types/leave";

interface DecisionFormProps {
  review: Review;
  onDecide: (outcome: DecisionOutcome, note: string, override: boolean) => void;
}

function DecisionForm({ review, onDecide }: DecisionFormProps) {
  const [reason, setReason] = useState("");
  const { blocked, flagged } = review.evaluation;
  const trimmed = reason.trim();

  const canApprove = !blocked && (!flagged || trimmed.length > 0);
  const canReject = trimmed.length > 0;

  return (
    <div className="mt-6 border-t border-slate-100 pt-5">
      <label htmlFor="decision-reason" className="block text-sm font-medium text-slate-700">
        Reason{" "}
        <span className="font-normal text-slate-400">
          {flagged ? "(required to override or reject)" : "(required to reject)"}
        </span>
      </label>
      <textarea
        id="decision-reason"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        rows={3}
        placeholder={
          flagged
            ? "Explain why this exception is acceptable"
            : "Share context with the employee"
        }
        className="mt-1.5 w-full resize-none rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-700 placeholder:text-slate-400"
      />

      {blocked && (
        <p className="mt-2 text-xs text-rose-600">
          This request breaks a hard rule and can't be approved. You can reject it with a reason.
        </p>
      )}
      {!blocked && flagged && (
        <p className="mt-2 text-xs text-amber-700">
          Approving goes past a team limit. The reason is saved with the decision.
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={!canApprove}
          onClick={() => onDecide("approved", trimmed, flagged)}
          className={`rounded-xl px-4 py-2.5 text-sm font-medium text-white transition-colors disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 ${
            flagged ? "bg-amber-600 hover:bg-amber-700" : "bg-emerald-600 hover:bg-emerald-700"
          }`}
        >
          {flagged ? "Approve with override" : "Approve"}
        </button>
        <button
          type="button"
          disabled={!canReject}
          onClick={() => onDecide("rejected", trimmed, false)}
          className="rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400 disabled:hover:bg-transparent"
        >
          Reject
        </button>
      </div>
    </div>
  );
}

interface RequestDetailProps {
  request: LeaveEntry;
  member: TeamMember | undefined;
  /** Only present while the request is pending. */
  review: Review | null;
  workingDays: number;
  onDecide: (outcome: DecisionOutcome, note: string, override: boolean) => void;
}

export default function RequestDetail({ request, member, review, workingDays, onDecide }: RequestDetailProps) {
  const style = leaveTypeStyles[request.type];

  return (
    <Card title="Request details" icon={<UserCheck size={18} className="text-brand" aria-hidden="true" />}>
      <div className="flex items-center gap-3">
        <Avatar name={request.employee} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-900">{request.employee}</p>
          <p className="truncate text-xs text-slate-500">
            {member ? `${member.role} · ${member.department}` : "Unknown employee"}
          </p>
        </div>
        <StatusBadge status={request.status} />
      </div>

      <dl className="mt-5 space-y-2 rounded-xl bg-slate-50 px-4 py-3 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500">Type</dt>
          <dd className="flex items-center gap-2 font-medium text-slate-800">
            <span className={`h-2 w-2 rounded-full ${style.dot}`} aria-hidden="true" />
            {style.label}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500">Dates</dt>
          <dd className="text-right font-medium text-slate-800">{formatRange(request.start, request.end)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500">Working days</dt>
          <dd className="font-medium text-slate-800">{workingDays}</dd>
        </div>
        {review && (
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Left after approval</dt>
            <dd
              className={`font-medium ${
                review.availableDays - workingDays < 0 ? "text-rose-600" : "text-slate-800"
              }`}
            >
              {pluralDays(review.availableDays - workingDays)}
            </dd>
          </div>
        )}
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500">Note</dt>
          <dd className="text-right text-slate-800">{request.note ?? "-"}</dd>
        </div>
      </dl>

      {review ? (
        <>
          <h3 className="mb-3 mt-6 text-xs font-medium text-slate-400">Checks (run again when you decide)</h3>
          <CheckList checks={review.evaluation.checks} />

          {review.evaluation.overlapping.length > 0 && (
            <div className="mt-6">
              <h3 className="mb-2 text-xs font-medium text-slate-400">Also away in this period</h3>
              <ul className="space-y-2">
                {review.evaluation.overlapping.map((l) => (
                  <li key={l.id} className="flex items-center justify-between gap-3 text-sm">
                    <span className="min-w-0 truncate text-slate-700">
                      {l.employee}
                      <span className="text-slate-400"> · {leaveTypeStyles[l.type].label}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2 text-xs text-slate-500">
                      {formatRange(l.start, l.end)}
                      <StatusBadge status={l.status} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <DecisionForm key={request.id} review={review} onDecide={onDecide} />
        </>
      ) : (
        <div className="mt-6 border-t border-slate-100 pt-5 text-sm">
          {request.decision ? (
            <>
              <p className="font-medium text-slate-800">
                {request.status === "approved" ? "Approved" : "Rejected"} by {request.decision.by}
                {request.decision.override && (
                  <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                    Override
                  </span>
                )}
              </p>
              {request.decision.note && <p className="mt-1.5 text-slate-600">{request.decision.note}</p>}
            </>
          ) : (
            <p className="text-slate-500">
              This request was {request.status} before decisions were recorded in this session.
            </p>
          )}
        </div>
      )}
    </Card>
  );
}
