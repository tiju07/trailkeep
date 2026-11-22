import { BookOpenText, ClipboardCheck, FolderSearch, LayoutDashboard, Link2, ListChecks } from "lucide-react";
import type { NavItem } from "@/design-system";
import { flags } from "@/fixtures/flags";

const openCount = flags.filter((f) => f.status === "open" || f.status === "in-review" || f.status === "escalated").length;

/** Workspace navigation, shared by the real /app shell and the walkthrough's simulated AppShell. */
export const NAV: (NavItem & { href: string })[] = [
  { id: "dashboard", label: "Dashboard", href: "/app/", icon: <LayoutDashboard /> },
  { id: "exceptions", label: "Exceptions", href: "/app/exceptions/", icon: <ListChecks />, badge: String(openCount) },
  { id: "cases", label: "Cases", href: "/app/cases/", icon: <FolderSearch /> },
  { id: "regulations", label: "Regulations", href: "/app/regulations/", icon: <BookOpenText /> },
  { id: "readiness", label: "Readiness", href: "/app/readiness/", icon: <ClipboardCheck /> },
  { id: "audit", label: "Audit log", href: "/app/audit/", icon: <Link2 /> },
];
