import { createContext } from "react";
import type { DecisionOutcome, LeaveEntry, LeaveType } from "../types/leave";

export interface NewLeaveRequest {
  type: LeaveType;
  start: string;
  end: string;
  note: string;
}

export interface LeaveContextValue {
  leaves: LeaveEntry[];
  addRequest: (request: NewLeaveRequest) => void;
  cancelRequest: (id: string) => void;
  decideRequest: (id: string, outcome: DecisionOutcome, note: string, override: boolean) => void;
}

export const LeaveContext = createContext<LeaveContextValue | null>(null);
