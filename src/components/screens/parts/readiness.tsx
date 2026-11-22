/* Presentational pieces shared by the /app screens and the walkthrough scenes. Kept apart from the page
 * modules so the landing page only loads what the walkthrough renders. */
import { StatusPill, Table, TBody, TD, TH, THead, TR, cn } from "@/design-system";
import { gapReport, observationPatterns, sopsById, type GapRow, type GapStatus } from "@/fixtures/readiness";

export const gapTone: Record<GapStatus, "success" | "warning" | "danger"> = { Covered: "success", Partial: "warning", Gap: "danger" };
export function ObservationChart({ reveal = 1 }: { reveal?: number }) {
  const max = Math.max(...observationPatterns.map((o) => o.count));
  return (
    <ul className="grid gap-2.5" aria-label="Observation themes by frequency, simulated">
      {observationPatterns.map((o) => (
        <li key={o.theme} className="grid grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)_28px] items-center gap-3 text-[13px]">
          <span className="truncate text-fg-2">{o.theme}</span>
          <span className="h-2 overflow-hidden rounded-full bg-surface-3" aria-hidden>
            <span className="block h-full rounded-full bg-accent" style={{ width: `${(o.count / max) * 100 * reveal}%` }} />
          </span>
          <span className="text-right tabular text-fg">{o.count}</span>
        </li>
      ))}
    </ul>
  );
}
/** Gap report. `highlight` rings rows with these statuses (used by the walkthrough). */
export function GapTable({
  rows = gapReport,
  reveal = rows.length,
  highlight,
}: {
  rows?: GapRow[];
  reveal?: number;
  highlight?: GapStatus[];
}) {
  return (
    <Table>
      <THead>
        <tr>
          <TH>Regulator theme</TH>
          <TH className="hidden @3xl:table-cell">Your SOPs</TH>
          <TH className="w-28">Status</TH>
        </tr>
      </THead>
      <TBody>
        {rows.slice(0, reveal).map((g) => {
          const hi = highlight?.includes(g.status);
          return (
            <TR key={g.theme} className={cn(hi && "bg-danger-soft/60 shadow-[inset_2px_0_0_var(--danger)]")}>
              <TD className="text-[13px]">
                <span className="font-medium text-fg">{g.theme}</span>
                <span className="block text-[12.5px] text-fg-muted">{g.finding}</span>
                <span className="mt-1 block font-mono text-[11.5px] text-fg-muted @3xl:hidden">{g.sopIds.join(", ")}</span>
              </TD>
              <TD className="hidden text-[12.5px] @3xl:table-cell">
                {g.sopIds.map((id) => (
                  <span key={id} className="block">
                    <span className="font-mono text-[11.5px] text-fg">{id}</span> {sopsById.get(id)?.title}
                  </span>
                ))}
              </TD>
              <TD>
                <StatusPill status={g.status} tone={gapTone[g.status]} />
              </TD>
            </TR>
          );
        })}
      </TBody>
    </Table>
  );
}
