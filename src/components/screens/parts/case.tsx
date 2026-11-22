/* Presentational pieces shared by the /app screens and the walkthrough scenes. Kept apart from the page
 * modules so the landing page only loads what the walkthrough renders. */
import { BadgeCheck, Check, Circle, Loader2, ShieldCheck, X } from "lucide-react";
import { Badge, StatusPill, Table, TBody, TD, TH, THead, TR, cn } from "@/design-system";
import { excerptsById } from "@/fixtures/regulations";
import type { AgentStep, CapaAction, CaseStatus, Hypothesis } from "@/fixtures/types";
import { checkCitation, fmtDate, userName } from "@/lib/derive";

export const caseTone: Record<CaseStatus, "warning" | "info" | "accent" | "neutral"> = {
  Open: "warning",
  Investigating: "info",
  "Awaiting QA approval": "accent",
  "CAPA in progress": "warning",
  Closed: "neutral",
};
export function AgentBanner() {
  return (
    <p className="flex items-start gap-2.5 rounded-md border border-accent/30 bg-accent-soft/60 px-3.5 py-2.5 text-[13px] text-fg-2">
      <ShieldCheck className="mt-0.5 size-4 shrink-0 text-accent-ink" aria-hidden />
      <span>
        <span className="font-medium text-fg">Read and draft only.</span> The agent can read records and draft text for QA. It has no
        permission to edit, delete or sign any record.
      </span>
    </p>
  );
}
/** Agent steps with progress. `progress` is 0 to 1 per step; omit it for a finished run. */
/** `dense` drops the tool name and clamps output to two lines, for narrow columns. */
export function AgentSteps({ steps, progress, dense }: { steps: AgentStep[]; progress?: number[]; dense?: boolean }) {
  return (
    <ol className="grid gap-2">
      {steps.map((s, i) => {
        const p = progress ? (progress[i] ?? 0) : 1;
        const state = p >= 1 ? "done" : p > 0 ? "running" : "waiting";
        return (
          <li
            key={s.id}
            className={cn(
              "grid grid-cols-[20px_minmax(0,1fr)] gap-x-3 gap-y-1 rounded-md border px-3 py-2.5",
              state === "running" ? "border-accent/50 bg-accent-soft/40" : "border-line",
            )}
          >
            <span className="mt-0.5" aria-hidden>
              {state === "done" ? (
                <Check className="size-4 text-success" />
              ) : state === "running" ? (
                <Loader2 className="size-4 animate-spin text-accent-ink" />
              ) : (
                <Circle className="size-4 text-fg-faint" />
              )}
            </span>
            <span className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[13px] font-medium text-fg">
                {i + 1}. {s.name}
                <span className="sr-only">, {state}</span>
              </span>
              {dense ? null : <span className="font-mono text-[11px] text-fg-muted">{s.tool}</span>}
            </span>
            <span />
            <span className={cn("text-[12.5px] text-fg-muted", dense && "line-clamp-2")}>
              {state === "done" ? s.output : state === "running" ? "Working" : "Waiting"}
            </span>
            {state === "running" ? (
              <span className="col-start-2 mt-1 h-1 overflow-hidden rounded-full bg-surface-3" aria-hidden>
                <span className="block h-full rounded-full bg-accent" style={{ width: `${p * 100}%` }} />
              </span>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
export function CitationChip({ id, onOpen, active }: { id: string; onOpen?: (id: string) => void; active?: boolean }) {
  const ex = excerptsById.get(id);
  const ok = checkCitation(id).ok;
  const cls = cn(
    "inline-flex h-7 items-center gap-1.5 rounded-sm border px-2 font-mono text-[11.5px] transition-colors",
    active ? "border-accent bg-accent-soft text-accent-ink" : "border-line-strong bg-surface text-fg-2",
    onOpen && "hover:border-accent hover:text-fg",
  );
  const label = ex ? `${ex.source.split(":")[0]?.replace(" (2011)", "").replace(" (2021)", "")} ${ex.ref}` : id;
  const body = (
    <>
      {ok ? <BadgeCheck className="size-3.5 text-success" aria-hidden /> : <X className="size-3.5 text-danger" aria-hidden />}
      {label}
      <span className="sr-only">{ok ? ", existence checked" : ", not found in the corpus"}</span>
    </>
  );
  return onOpen ? (
    <button type="button" className={cls} onClick={() => onOpen(id)} aria-haspopup="dialog">
      {body}
    </button>
  ) : (
    <span className={cls}>{body}</span>
  );
}
function EvidenceRefs({ ids }: { ids: string[] }) {
  if (ids.length === 0) return <span className="text-[11.5px] text-fg-muted">No record found</span>;
  return (
    <span className="inline-flex flex-wrap gap-1">
      {ids.map((id) => (
        <a
          key={id}
          href={`#evidence-${id}`}
          className="rounded-sm bg-surface-3 px-1.5 font-mono text-[11px] leading-5 text-fg-2 hover:text-fg"
        >
          {id}
        </a>
      ))}
    </span>
  );
}
export function HypothesisCard({
  h,
  onCite,
  reveal = 99,
  linked = true,
}: {
  h: Hypothesis;
  onCite?: (id: string) => void;
  reveal?: number;
  linked?: boolean;
}) {
  const list = (items: Hypothesis["supporting"], kind: "for" | "against", offset: number) => (
    <ul className="grid gap-1.5">
      {items.map((s, i) =>
        offset + i < reveal ? (
          <li key={i} className="grid grid-cols-[16px_minmax(0,1fr)] gap-2 text-[13px]">
            <span
              aria-hidden
              className={cn(
                "mt-0.5 grid size-4 place-items-center rounded-sm text-[11px] font-semibold",
                kind === "for" ? "bg-success-soft text-success" : "bg-danger-soft text-danger",
              )}
            >
              {kind === "for" ? "+" : "-"}
            </span>
            <span className="text-fg-2">
              <span className="sr-only">{kind === "for" ? "Supporting: " : "Contradicting: "}</span>
              {s.text}{" "}
              {linked ? (
                <EvidenceRefs ids={s.evidenceIds} />
              ) : (
                <span className="font-mono text-[11px] text-fg-muted">{s.evidenceIds.join(" ")}</span>
              )}
            </span>
          </li>
        ) : null,
      )}
    </ul>
  );
  return (
    <article className="grid gap-3 rounded-lg border border-line bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-[14px] font-medium text-fg">
          <span className="font-mono text-[12px] text-fg-muted">{h.id}</span> {h.title}
        </h3>
        <Badge tone={h.likelihood === "More likely" ? "warning" : "neutral"}>{h.likelihood}</Badge>
      </div>
      <div className="grid gap-3 @3xl:grid-cols-2">
        <div className="grid content-start gap-1.5">
          <span className="label">Supporting</span>
          {list(h.supporting, "for", 0)}
        </div>
        <div className="grid content-start gap-1.5">
          <span className="label">Contradicting</span>
          {list(h.contradicting, "against", h.supporting.length)}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1.5 border-t border-line pt-3">
        <span className="mr-1 text-[12px] text-fg-muted">Cites</span>
        {h.citationIds.map((c) => (
          <CitationChip key={c} id={c} onOpen={onCite} />
        ))}
      </div>
    </article>
  );
}
export function CapaTable({ capa, approved }: { capa: CapaAction[]; approved?: boolean }) {
  return (
    <Table>
      <THead>
        <tr>
          <TH className="w-24">Type</TH>
          <TH>Action</TH>
          <TH className="hidden @3xl:table-cell">Owner</TH>
          <TH className="hidden @3xl:table-cell">Due</TH>
          <TH className="w-28">Status</TH>
        </tr>
      </THead>
      <TBody>
        {capa.map((c) => (
          <TR key={c.id}>
            <TD className="text-[13px]">{c.type}</TD>
            <TD className="text-[13px]">
              {c.action}
              <span className="mt-0.5 block text-[12px] text-fg-muted @3xl:hidden">
                {userName(c.owner)}, due {fmtDate(c.due)}
              </span>
            </TD>
            <TD className="hidden whitespace-nowrap text-[13px] @3xl:table-cell">{userName(c.owner)}</TD>
            <TD className="hidden whitespace-nowrap text-[13px] tabular @3xl:table-cell">{fmtDate(c.due)}</TD>
            <TD>
              <StatusPill status={approved ? "Approved" : c.status} tone={approved ? "success" : "neutral"} />
            </TD>
          </TR>
        ))}
      </TBody>
    </Table>
  );
}
