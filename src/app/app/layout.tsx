import type { ReactNode } from "react";
import { WorkspaceShell } from "@/components/app/WorkspaceShell";

export default function AppLayout({ children }: { children: ReactNode }) {
  return <WorkspaceShell>{children}</WorkspaceShell>;
}
