import { useContext } from "react";
import { DirectoryContext } from "./directoryContext";

export function useDirectory() {
  const context = useContext(DirectoryContext);
  if (!context) throw new Error("useDirectory must be used inside <DirectoryProvider>");
  return context;
}
