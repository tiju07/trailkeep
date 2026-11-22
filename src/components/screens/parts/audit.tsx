/* Presentational pieces shared by the /app screens and the walkthrough scenes. Kept apart from the page
 * modules so the landing page only loads what the walkthrough renders. */
import { cn } from "@/design-system";
import type { ChainEntry, LinkStatus } from "@/lib/hashchain";

export const TAMPER_SEQ = 7;
export const TAMPER_TEXT = "Signed (Review). Reason: looks fine";
export type BlockState = LinkStatus | "unchecked" | "after-break";
/** Row of blocks, one per record. Used on the audit page and in the walkthrough. */
export function ChainStrip({ entries, states, tamperedSeq }: { entries: ChainEntry[]; states: BlockState[]; tamperedSeq?: number | null }) {
  return (
    <ol className="flex flex-wrap items-center gap-0.5" aria-label="Hash chain">
      {entries.map((e, i) => {
        const st = states[i] ?? "unchecked";
        return (
          <li key={e.seq} className="flex items-center gap-1">
            {i > 0 ? (
              <span
                aria-hidden
                className={cn(
                  "h-px w-1.5",
                  st === "broken-link" || st === "hash-mismatch" ? "bg-danger" : st === "ok" ? "bg-success" : "bg-line-strong",
                )}
              />
            ) : null}
            <span
              className={cn(
                "grid h-7 min-w-7 place-items-center rounded-[4px] border px-1 font-mono text-[10.5px] tabular transition-colors duration-200",
                st === "ok" && "border-success/40 bg-success-soft text-success",
                (st === "hash-mismatch" || st === "broken-link") && "border-danger bg-danger text-white",
                st === "after-break" && "border-danger/40 bg-danger-soft text-danger",
                st === "unchecked" && "border-line bg-surface text-fg-muted",
                e.seq === tamperedSeq && st === "unchecked" && "border-warning text-warning",
              )}
              title={`Record ${e.seq}: ${st}`}
            >
              {e.seq}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
export const short = (h: string) => `${h.slice(0, 8)}…${h.slice(-4)}`;
