import type { ReactNode, SelectHTMLAttributes } from "react";
import { BadgeCheck, ExternalLink, FlaskConical, ShieldCheck } from "lucide-react";
import { Badge, cn, type Tone } from "@/design-system";
import { topicLabel, UNVERIFIED_WORDING_SOURCES } from "@/fixtures/regulations";
import type { Excerpt, SystemId } from "@/fixtures/types";
import { riskPct, systemName, type RiskBreakdown } from "@/lib/derive";

/* Small product-specific pieces built in the Foundry style. Logged in docs/DESIGN_SYSTEM_REQUESTS.md where general. */

export const SYSTEM_TONE: Record<SystemId, string> = {
  "cds-n": "var(--accent)",
  "cds-s": "var(--info)",
  lims: "var(--success)",
  "inst-07": "var(--warning)",
};

export function SystemTag({ id, className }: { id: SystemId; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap text-[12px] text-fg-2", className)}>
      <span aria-hidden className="size-2 rounded-[2px]" style={{ background: SYSTEM_TONE[id] }} />
      {systemName(id)}
    </span>
  );
}

const bandTone: Record<RiskBreakdown["band"], Tone> = { High: "danger", Medium: "warning", Low: "neutral" };

/** Risk as a number, a band word and a split bar showing the rule part and the model part. */
export function RiskMeter({ r, compact }: { r: RiskBreakdown; compact?: boolean }) {
  return (
    <div className={cn("grid gap-1", compact ? "w-24" : "w-32")}>
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[13px] font-medium tabular text-fg">{riskPct(r.risk)}</span>
        <Badge tone={bandTone[r.band]} className="px-1.5 py-0 text-[11px] leading-[18px]">
          {r.band}
        </Badge>
      </div>
      <div className="flex h-1.5 overflow-hidden rounded-full bg-surface-3" role="img" aria-label={`Rules ${riskPct(r.rulePart)}, model ${riskPct(r.modelPart)}`}>
        <span className="h-full bg-fg-2" style={{ width: `${r.rulePart * 100}%` }} />
        <span className="h-full bg-accent" style={{ width: `${r.modelPart * 100}%` }} />
      </div>
    </div>
  );
}

export function RiskLegend() {
  return (
    <span className="inline-flex items-center gap-3 text-[12px] text-fg-muted">
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden className="size-2 rounded-[2px] bg-fg-2" /> Rules
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden className="size-2 rounded-[2px] bg-accent" /> Model (simulated)
      </span>
    </span>
  );
}

export function SyntheticBadge({ className }: { className?: string }) {
  return (
    <Badge mono className={className}>
      Synthetic
    </Badge>
  );
}

export function SimulatedNote({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <p className={cn("inline-flex items-center gap-1.5 text-[12px] text-fg-muted", className)}>
      <FlaskConical className="size-3.5" aria-hidden />
      <span>
        <span className="font-medium text-fg-2">Simulated.</span> {children ?? "Nothing was sent or stored. A reload resets the demo."}
      </span>
    </p>
  );
}

/** Native select in the Foundry input style. Keeps keyboard and screen reader behaviour for free. */
export function Select({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-9 w-full appearance-none rounded-md border border-line-strong bg-surface bg-[length:16px] bg-[right_8px_center] bg-no-repeat pl-3 pr-8 text-sm text-fg",
        "hover:border-fg-faint focus:border-accent focus:shadow-[0_0_0_3px_var(--accent-ring)] focus:outline-none",
        className,
      )}
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2394949c' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
      }}
      {...rest}
    >
      {children}
    </select>
  );
}

export function ExistenceChecked({ ok = true }: { ok?: boolean }) {
  return ok ? (
    <span className="inline-flex items-center gap-1 text-[12px] font-medium text-success">
      <BadgeCheck className="size-3.5" aria-hidden /> Existence checked
    </span>
  ) : (
    <span className="text-[12px] font-medium text-danger">Citation not found in corpus</span>
  );
}

/** One regulation excerpt with its source, kind (quote or paraphrase) and a link to the public source. */
export function ExcerptCard({ ex, checked, className }: { ex: Excerpt; checked?: boolean; className?: string }) {
  const unverified = UNVERIFIED_WORDING_SOURCES.has(ex.source);
  return (
    <article className={cn("grid gap-2 rounded-lg border border-line bg-surface p-4", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="font-mono text-[12px] text-fg-muted">
            {ex.source} · {ex.ref}
          </p>
          <h3 className="text-[14px] font-medium text-fg">{ex.heading}</h3>
        </div>
        <Badge tone={ex.kind === "quote" ? "info" : "neutral"} mono>
          {ex.kind === "quote" ? "Verbatim quote" : "Paraphrase"}
        </Badge>
      </div>
      {ex.kind === "quote" ? (
        <blockquote className="border-l-2 border-line-strong pl-3 text-[13.5px] leading-relaxed text-fg-2">&ldquo;{ex.text}&rdquo;</blockquote>
      ) : (
        <p className="text-[13.5px] leading-relaxed text-fg-2">{ex.text}</p>
      )}
      {ex.fragment ? (
        <p className="text-[12.5px] text-fg-muted">
          Source wording: <q className="text-fg-2">{ex.fragment}</q>
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-fg-muted">
        {checked ? <ExistenceChecked /> : null}
        <span className="inline-flex items-center gap-1">
          <ShieldCheck className="size-3.5" aria-hidden />
          {unverified ? "Paraphrase. Exact wording not checked in this build" : `Checked against source ${ex.verifiedOn}`}
        </span>
        <a href={ex.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-fg-2 underline-offset-4 hover:text-fg hover:underline">
          Public source <ExternalLink className="size-3" aria-hidden />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
        <span>{ex.topics.map(topicLabel).join(", ")}</span>
      </div>
    </article>
  );
}

/** Section wrapper used across screens: a Card-like panel with a mono label header. */
export function Panel({ title, action, children, className, bodyClassName, id }: { title: ReactNode; action?: ReactNode; children: ReactNode; className?: string; bodyClassName?: string; id?: string }) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-title` : undefined} className={cn("min-w-0 rounded-lg border border-line bg-surface shadow-[var(--inner-highlight)]", className)}>
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2">
        <h2 id={id ? `${id}-title` : undefined} className="text-[14px] font-medium tracking-tight text-fg">
          {title}
        </h2>
        {action}
      </div>
      <div className={cn("p-4", bodyClassName)}>{children}</div>
    </section>
  );
}
