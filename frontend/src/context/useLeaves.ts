import { useContext } from "react";
import { LeaveContext } from "./leaveContext";

export function useLeaves() {
  const context = useContext(LeaveContext);
  if (!context) throw new Error("useLeaves must be used inside <LeaveProvider>");
  return context;
}
