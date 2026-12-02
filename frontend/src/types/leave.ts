export type LeaveType = "vacation" | "pto" | "unpaid";
export type RequestStatus = "pending" | "approved" | "rejected";

export interface LeaveEntry {
  id: string;
  employee: string;
  type: LeaveType;
  start: string; // YYYY-MM-DD
  end: string; // YYYY-MM-DD (inclusive)
  status: RequestStatus;
}

export interface Holiday {
  date: string; // YYYY-MM-DD
  name: string;
}

export interface TeamMember {
  name: string;
  role: string;
}

export interface Balance {
  remaining: number;
  total: number;
}
