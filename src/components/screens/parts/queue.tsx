"use client";

/* Presentational pieces shared by the /app screens and the walkthrough scenes. Kept apart from the page
 * modules so the landing page only loads what the walkthrough renders. */
import type { CSSProperties } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { StatusPill, Table, TBody, TD, TH, THead, TR, cn } from "@/design-system";
import { RiskMeter, SYSTEM_TONE } from "@/components/app/ui";
import type { Flag, FlagStatus } from "@/fixtures/types";
import { fmtDateTime, patternLabel, risk, statusLabel, statusTone, userName } from "@/lib/derive";

type RowProps = {
  items: Flag[];
  selectedId?: string | null;
  statusOf?: (f: Flag) => FlagStatus;
  rowStyle?: (f: Flag, i: number) => CSSProperties | undefined;
  /** Walkthrough mode: plain rows, no links. */
  static?: boolean;
};
export const href = (f: Flag) => `/app/exceptions/${f.id}/`;
/** Wide layout: a dense table. The flag title is the link; clicking anywhere on the row also opens it. */
export function QueueTable({ items, selectedId, statusOf = (f) => f.status, rowStyle, static: isStatic }: RowProps) {
  const router = useRouter();
  return (
    <Table aria-label="Exception queue" className="table-fixed">
      <THead>
        <tr>
          <TH className="w-[150px]">Risk</TH>
          <TH>Flag</TH>
          <TH className="w-[170px]">Pattern</TH>
          <TH className="w-[150px]">Who</TH>
          <TH className="w-[120px]">Status</TH>
          <TH className="hidden w-[110px] @5xl:table-cell">Detected</TH>
        </tr>
      </THead>
      <TBody>
        {items.map((f, i) => {
          const st = statusOf(f);
          const selected = f.id === selectedId;
          return (
            <TR
              key={f.id}
              data-flag={f.id}
              interactive={!isStatic}
              selected={selected}
              onClick={isStatic ? undefined : () => router.push(href(f))}
              className={cn(selected && "shadow-[inset_2px_0_0_var(--accent)]")}
              style={rowStyle?.(f, i)}
            >
              <TD className="py-2.5">
                <RiskMeter r={risk(f)} />
              </TD>
              <TD className="min-w-0 py-2.5">
                <span className="flex items-center gap-2">
                  <span className="font-mono text-[12px] text-fg-muted">{f.id}</span>
                  <span className="flex gap-1" aria-hidden>
                    {f.systems.map((s) => (
                      <span key={s} className="size-2 rounded-[2px]" style={{ background: SYSTEM_TONE[s] }} />
                    ))}
                  </span>
                </span>
                {isStatic ? (
                  <span className="block truncate text-[13.5px] font-medium text-fg">{f.title}</span>
                ) : (
                  <Link
                    href={href(f)}
                    onClick={(e) => e.stopPropagation()}
                    className="block truncate text-[13.5px] font-medium text-fg hover:underline"
                  >
                    {f.title}
                  </Link>
                )}
                <span className="block truncate text-[12px] text-fg-muted">{f.sample}</span>
              </TD>
              <TD className="truncate py-2.5 text-[13px]">{patternLabel[f.pattern]}</TD>
              <TD className="py-2.5 text-[13px]">
                <span className="block truncate">{f.user ? userName(f.user) : "Unresolved"}</span>
                <span className="block truncate font-mono text-[11.5px] text-fg-muted">{f.account}</span>
              </TD>
              <TD className="py-2.5">
                <StatusPill status={statusLabel[st]} tone={statusTone[st]} />
              </TD>
              <TD className="hidden whitespace-nowrap py-2.5 text-[12.5px] tabular text-fg-muted @5xl:table-cell">
                {fmtDateTime(f.detectedAt)}
              </TD>
            </TR>
          );
        })}
      </TBody>
    </Table>
  );
}
/** Narrow layout: one card per flag. */
export function QueueCards({ items, selectedId, statusOf = (f) => f.status, static: isStatic }: RowProps) {
  return (
    <ul className="grid gap-2" aria-label="Exception queue">
      {items.map((f) => {
        const st = statusOf(f);
        const body = (
          <>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-[12px] text-fg-muted">{f.id}</p>
                <p className="text-[14px] font-medium leading-snug text-fg">{f.title}</p>
              </div>
              <RiskMeter r={risk(f)} compact />
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12.5px] text-fg-muted">
              <StatusPill status={statusLabel[st]} tone={statusTone[st]} />
              <span>{patternLabel[f.pattern]}</span>
              <span>{f.user ? userName(f.user) : f.account}</span>
            </div>
          </>
        );
        const cls = cn(
          "grid gap-2.5 rounded-lg border bg-surface p-3.5",
          f.id === selectedId ? "border-accent bg-accent-soft/50" : "border-line",
        );
        return (
          <li key={f.id} data-flag={f.id}>
            {isStatic ? (
              <div className={cls}>{body}</div>
            ) : (
              <Link href={href(f)} className={cn(cls, "block hover:border-line-strong")}>
                {body}
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}
