"use client";

import { useState, type CSSProperties } from "react";
import { Clock3, Minus, Plus } from "lucide-react";
import { Badge, cn } from "@/design-system";
import { SYSTEM_TONE, SystemTag } from "@/components/app/ui";
import type { SystemId } from "@/fixtures/types";
import { eventLabel, fmtTime, systemName, type AlignedEvent, type ClockAlignment } from "@/lib/derive";

const LANE_ORDER: SystemId[] = ["cds-n", "cds-s", "inst-07", "lims"];

type Props = {
  events: AlignedEvent[];
  alignments: ClockAlignment[];
  /** Number of events (in aligned time order) to show. Used by the walkthrough to fill lanes over time. */
  reveal?: number;
  /** Opacity of the clock note, 0 to 1. Walkthrough only. */
  noteK?: number;
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  zoom?: number;
  className?: string;
  /** Force a layout instead of following the container width. */
  view?: "lanes" | "list";
};

export function ClockNote({ a, style }: { a: ClockAlignment; style?: CSSProperties }) {
  return (
    <p
      className="flex items-start gap-2 rounded-md border border-warning/30 bg-warning-soft px-3 py-2 text-[12.5px] text-fg-2"
      style={style}
    >
      <Clock3 className="mt-0.5 size-3.5 shrink-0 text-warning" aria-hidden />
      <span>
        <span className="font-medium text-fg">
          {systemName(a.system)} clock runs {Math.round(a.offsetSec / 60)} minutes behind.
        </span>{" "}
        Its events are shifted +{a.offsetSec} s to line up with CDS North, from {a.pairs} paired injections (spread {a.spreadSec} s).
        Confidence: <span className="font-medium text-fg">{a.confidence}</span>.
      </span>
    </p>
  );
}

/** One label per run of consecutive flagged events with the same label, such as "Re-integrated (4)". */
function groupLabels(lane: AlignedEvent[]): Map<string, { text: string; n: number }> {
  const out = new Map<string, { text: string; n: number }>();
  let head: AlignedEvent | null = null;
  let count = 0;
  let n = 0;
  const flush = () => {
    if (head) out.set(head.id, { text: count > 1 ? `${eventLabel(head)} (${count})` : eventLabel(head), n: n++ });
  };
  for (const e of lane) {
    if (!e.highlight) continue;
    if (head && eventLabel(head) === eventLabel(e)) count++;
    else {
      flush();
      head = e;
      count = 1;
    }
  }
  flush();
  return out;
}

/** Swim lanes, one per system, on one aligned time axis. */
export function TimelineLanes({ events, alignments, reveal = events.length, selectedId, onSelect, zoom = 1 }: Props) {
  const lanes = LANE_ORDER.filter((s) => events.some((e) => e.system === s));
  const t0 = Math.min(...events.map((e) => e.alignedAt));
  const t1 = Math.max(...events.map((e) => e.alignedAt));
  const pad = (t1 - t0) * 0.04 || 60_000;
  const start = t0 - pad;
  const span = t1 - t0 + pad * 2;
  const x = (t: number) => ((t - start) / span) * 100;
  const shown = new Set(events.slice(0, reveal).map((e) => e.id));
  const off = new Map(alignments.map((a) => [a.system, a]));
  const ticks = Array.from({ length: 5 }, (_, i) => start + (span * (i + 0.5)) / 5);
  const laneH = 64;

  return (
    <div className="grid grid-cols-[112px_minmax(0,1fr)] overflow-hidden rounded-md border border-line">
      <div className="border-r border-line bg-bg-subtle">
        <div className="h-7 border-b border-line" />
        {lanes.map((s) => (
          <div key={s} className="flex flex-col justify-center gap-0.5 border-b border-line px-3 last:border-b-0" style={{ height: laneH }}>
            <SystemTag id={s} />
            {off.get(s) ? (
              <span className="font-mono text-[10.5px] text-warning">+{off.get(s)?.offsetSec} s aligned</span>
            ) : (
              <span className="font-mono text-[10.5px] text-fg-muted">{s === "cds-n" ? "reference clock" : "synced"}</span>
            )}
          </div>
        ))}
      </div>
      <div
        className="overflow-x-auto"
        tabIndex={zoom > 1 ? 0 : -1}
        aria-label={zoom > 1 ? "Timeline, scroll sideways to pan" : undefined}
        role={zoom > 1 ? "region" : undefined}
      >
        <div className="relative" style={{ width: `${zoom * 100}%`, minWidth: "100%" }}>
          <div className="relative h-7 border-b border-line">
            {ticks.map((t) => (
              <span
                key={t}
                className="absolute top-1.5 -translate-x-1/2 font-mono text-[10.5px] text-fg-muted tabular"
                style={{ left: `${x(t)}%` }}
              >
                {fmtTime(t, false)}
              </span>
            ))}
          </div>
          {lanes.map((s) => {
            const laneEvents = events.filter((e) => e.system === s);
            const labels = groupLabels(laneEvents.filter((e) => shown.has(e.id)));
            return (
              <div key={s} className="relative border-b border-line last:border-b-0" style={{ height: laneH }}>
                <div className="absolute inset-x-0 top-1/2 h-px bg-line" aria-hidden />
                {laneEvents.map((e, i) => {
                  if (!shown.has(e.id)) return null;
                  const left = x(e.alignedAt);
                  const shifted = e.shiftedSec !== 0;
                  const next = laneEvents[i + 1];
                  const label = eventLabel(e);
                  const sel = e.id === selectedId;
                  return (
                    <div key={e.id}>
                      {e.action === "log.gap" && next ? (
                        <span
                          aria-hidden
                          className="absolute top-1/2 h-3 -translate-y-1/2 rounded-sm border border-danger/40"
                          style={{
                            left: `${left}%`,
                            width: `${x(next.alignedAt) - left}%`,
                            background: "repeating-linear-gradient(135deg, var(--danger-soft) 0 4px, transparent 4px 8px)",
                          }}
                        />
                      ) : null}
                      {shifted ? (
                        <>
                          <span
                            aria-hidden
                            className="absolute top-1/2 h-px -translate-y-1/2 border-t border-dashed border-warning"
                            style={{
                              left: `${x(e.alignedAt - e.shiftedSec * 1000)}%`,
                              width: `${left - x(e.alignedAt - e.shiftedSec * 1000)}%`,
                            }}
                          />
                          <span
                            aria-hidden
                            className="absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-warning"
                            style={{ left: `${x(e.alignedAt - e.shiftedSec * 1000)}%` }}
                          />
                        </>
                      ) : null}
                      {/* Markers are pointer shortcuts only: dense events cannot meet the 24 px target spacing,
                          so keyboard and screen reader users select events in the List view or the raw rows. */}
                      <span
                        aria-hidden
                        onClick={onSelect ? () => onSelect(e.id) : undefined}
                        title={`${fmtTime(e.alignedAt)} ${systemName(e.system)}: ${label}. ${e.detail}`}
                        className={cn(
                          "absolute top-1/2 grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full",
                          onSelect && "cursor-pointer hover:bg-surface-3",
                        )}
                        style={{ left: `${left}%` }}
                      >
                        <span
                          className={cn(
                            "block size-3 rotate-45 rounded-[2px] border-2",
                            sel && "ring-2 ring-accent ring-offset-2 ring-offset-surface",
                            shifted && "border-dashed",
                          )}
                          style={{
                            borderColor: e.highlight ? "var(--danger)" : SYSTEM_TONE[e.system],
                            background: e.highlight ? "var(--danger)" : "var(--surface)",
                          }}
                        />
                      </span>
                      {labels.has(e.id) ? (
                        <span
                          className={cn(
                            "pointer-events-none absolute -translate-x-1/2 whitespace-nowrap text-[10.5px] font-medium text-danger",
                            (labels.get(e.id)?.n ?? 0) % 2 ? "top-[calc(50%+11px)]" : "bottom-[calc(50%+11px)]",
                          )}
                          style={{ left: `${left}%` }}
                          aria-hidden
                        >
                          {labels.get(e.id)?.text}
                        </span>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function TimelineLegend() {
  return (
    <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-fg-muted">
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden className="size-2.5 rotate-45 rounded-[2px] bg-danger" /> Flagged event
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden className="size-2.5 rotate-45 rounded-[2px] border-2 border-dashed border-warning" /> Shifted to aligned time
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden className="size-2 rounded-full border border-dashed border-warning" /> Time as the system recorded it
      </span>
    </p>
  );
}

/** Vertical list alternative, used on phones and on request. */
export function TimelineList({ events, reveal = events.length, selectedId, onSelect }: Props) {
  return (
    <ol className="grid">
      {events.slice(0, reveal).map((e) => {
        const sel = e.id === selectedId;
        const body = (
          <>
            <span className="font-mono text-[11.5px] text-fg-muted tabular">{fmtTime(e.alignedAt)}</span>
            <span className="min-w-0">
              <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className={cn("text-[13px] font-medium", e.highlight ? "text-danger" : "text-fg")}>{eventLabel(e)}</span>
                <SystemTag id={e.system} className="text-[11.5px]" />
                {e.shiftedSec ? <span className="font-mono text-[10.5px] text-warning">+{e.shiftedSec} s</span> : null}
                {e.highlight ? (
                  <Badge tone="danger" className="px-1.5 py-0 text-[10.5px] leading-[16px]">
                    Flagged
                  </Badge>
                ) : null}
              </span>
              <span className="block text-[12.5px] text-fg-muted">
                {e.object}. {e.detail}
                {e.reason ? `. Reason: ${e.reason}` : ""}
              </span>
            </span>
          </>
        );
        const cls = cn(
          "grid w-full grid-cols-[64px_minmax(0,1fr)] gap-3 border-l-2 py-2 pl-3 text-left",
          sel ? "border-accent bg-accent-soft/50" : e.highlight ? "border-danger" : "border-line",
        );
        return (
          <li key={e.id}>
            {onSelect ? (
              <button type="button" className={cn(cls, "hover:bg-surface-2")} onClick={() => onSelect(e.id)} aria-pressed={sel}>
                {body}
              </button>
            ) : (
              <div className={cls}>{body}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/** Interactive timeline for the flag page: lanes with zoom and pan on wide screens, a list on phones. */
export function EvidenceTimeline(props: Props) {
  const [zoom, setZoom] = useState(1);
  const [view, setView] = useState<"lanes" | "list">("lanes");
  return (
    <div className="grid gap-3">
      {props.alignments.map((a) => (
        <ClockNote key={a.system} a={a} />
      ))}
      <div className="hidden flex-wrap items-center justify-between gap-2 @3xl:flex">
        <div role="group" aria-label="Timeline view" className="inline-flex rounded-md border border-line p-0.5">
          {(["lanes", "list"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={cn(
                "h-7 rounded-[4px] px-2.5 text-[12.5px] font-medium",
                view === v ? "bg-surface-3 text-fg" : "text-fg-muted hover:text-fg",
              )}
            >
              {v === "lanes" ? "Swim lanes" : "List"}
            </button>
          ))}
        </div>
        {view === "lanes" ? (
          <div className="flex items-center gap-1.5 text-[12.5px] text-fg-muted">
            <span>Zoom</span>
            <button
              type="button"
              className="inline-grid size-7 place-items-center rounded-md border border-line hover:bg-surface-2 disabled:opacity-40"
              onClick={() => setZoom((z) => Math.max(1, z / 2))}
              disabled={zoom <= 1}
              aria-label="Zoom out"
            >
              <Minus className="size-3.5" aria-hidden />
            </button>
            <span className="w-7 text-center tabular text-fg" aria-live="polite">
              {zoom}x
            </span>
            <button
              type="button"
              className="inline-grid size-7 place-items-center rounded-md border border-line hover:bg-surface-2 disabled:opacity-40"
              onClick={() => setZoom((z) => Math.min(8, z * 2))}
              disabled={zoom >= 8}
              aria-label="Zoom in"
            >
              <Plus className="size-3.5" aria-hidden />
            </button>
            {zoom > 1 ? <span className="hidden @4xl:inline">Scroll sideways to pan</span> : null}
          </div>
        ) : null}
      </div>
      <div className={cn("hidden", view === "lanes" && "@3xl:block")}>
        <TimelineLanes {...props} zoom={zoom} />
        <TimelineLegend />
      </div>
      <div className={cn(view === "lanes" && "@3xl:hidden")}>
        <TimelineList {...props} />
      </div>
    </div>
  );
}
