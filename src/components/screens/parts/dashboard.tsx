/* Presentational pieces shared by the /app screens and the walkthrough scenes. Kept apart from the page
 * modules so the landing page only loads what the walkthrough renders. */
import { cases } from "@/fixtures/cases";
import { falseAlarms, workload } from "@/fixtures/dashboard";
import { flags } from "@/fixtures/flags";
import type { Flag, FlagStatus } from "@/fixtures/types";
import { DAILY_REVIEW_BUDGET } from "@/fixtures/world";
import { isOpenStatus, risk } from "@/lib/derive";

export type DashboardCounts = { open: number; high: number; reviewedToday: number; openCases: number; falseAlarm: number };
export function dashboardCounts(statusOf: (f: Flag) => FlagStatus = (f) => f.status, extraReviewed = 0): DashboardCounts {
  const open = flags.filter((f) => isOpenStatus(statusOf(f)));
  const today = workload[workload.length - 1];
  return {
    open: open.length,
    high: open.filter((f) => risk(f).band === "High").length,
    reviewedToday: (today?.reviewed ?? 0) + extraReviewed,
    openCases: cases.filter((c) => c.status !== "Closed").length,
    falseAlarm: Math.round((falseAlarms[falseAlarms.length - 1]?.rate ?? 0) * 100),
  };
}
/** The hairline stat strip at the top of the dashboard. Values can be animated by the walkthrough. */
export function DashboardStats({ c }: { c: DashboardCounts }) {
  const items = [
    { label: "Open flags", value: String(Math.round(c.open)), note: "Across 4 systems" },
    { label: "High risk", value: String(Math.round(c.high)), note: "Score 70 or more" },
    { label: "Reviewed today", value: `${Math.round(c.reviewedToday)} / ${DAILY_REVIEW_BUDGET}`, note: "Daily review budget" },
    { label: "Open cases", value: String(Math.round(c.openCases)), note: "Investigations" },
  ];
  return (
    <div className="hairline grid-cols-2 @3xl:grid-cols-4">
      {items.map((s) => (
        <div key={s.label} className="grid gap-1 px-4 py-3.5">
          <span className="label">{s.label}</span>
          <span className="text-[26px] font-medium leading-none tracking-tight text-fg tabular">{s.value}</span>
          <span className="text-[12px] text-fg-muted">{s.note}</span>
        </div>
      ))}
    </div>
  );
}
