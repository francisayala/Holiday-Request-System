export type LeaveType = "vacation" | "pto" | "unpaid";
export type RequestStatus = "pending" | "approved" | "rejected";

export type DecisionOutcome = "approved" | "rejected";

export interface Decision {
  by: string;
  note: string;
  /** Approved even though a team limit was exceeded. */
  override: boolean;
}

export interface LeaveEntry {
  id: string;
  employee: string;
  type: LeaveType;
  start: string; // YYYY-MM-DD
  end: string; // YYYY-MM-DD (inclusive)
  status: RequestStatus;
  note?: string;
  decision?: Decision;
}

export interface Holiday {
  date: string; // YYYY-MM-DD
  name: string;
}

export interface RestrictedPeriod {
  start: string;
  end: string;
  name: string;
}

export interface TeamMember {
  name: string;
  role: string;
  department: string;
}

export interface Balance {
  remaining: number;
  total: number;
}
