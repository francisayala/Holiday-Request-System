import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { currentUser, leaves as initialLeaves } from "../data/mock";
import type { LeaveEntry } from "../types/leave";
import { LeaveContext } from "./leaveContext";
import type { LeaveContextValue } from "./leaveContext";

export default function LeaveProvider({ children }: { children: ReactNode }) {
  const [leaves, setLeaves] = useState<LeaveEntry[]>(initialLeaves);

  const value = useMemo<LeaveContextValue>(
    () => ({
      leaves,
      addRequest: (request) => {
        const entry: LeaveEntry = {
          id: `req-${Date.now()}`,
          employee: currentUser.name,
          type: request.type,
          start: request.start,
          end: request.end,
          status: "pending",
          note: request.note || undefined,
        };
        setLeaves((prev) => [...prev, entry]);
      },
      // Only your own pending requests can be cancelled. The backend will enforce this too.
      cancelRequest: (id) =>
        setLeaves((prev) =>
          prev.filter((l) => !(l.id === id && l.employee === currentUser.name && l.status === "pending")),
        ),
      // Only pending requests of other people can be decided. The backend will enforce this too.
      decideRequest: (id, outcome, note, override) =>
        setLeaves((prev) =>
          prev.map((l) =>
            l.id === id && l.status === "pending" && l.employee !== currentUser.name
              ? { ...l, status: outcome, decision: { by: currentUser.name, note, override } }
              : l,
          ),
        ),
    }),
    [leaves],
  );

  return <LeaveContext.Provider value={value}>{children}</LeaveContext.Provider>;
}
