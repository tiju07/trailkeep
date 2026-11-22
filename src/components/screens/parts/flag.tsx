/* Presentational pieces shared by the /app screens and the walkthrough scenes. Kept apart from the page
 * modules so the landing page only loads what the walkthrough renders. */
import Link from "next/link";
import type { ReactNode } from "react";
import { Badge, StatusPill, cn } from "@/design-system";
import { RiskLegend, RiskMeter, SyntheticBadge, SystemTag } from "@/components/app/ui";
import { casesById } from "@/fixtures/cases";
import type { Flag, FlagStatus } from "@/fixtures/types";
import { fmtDateTime, patternLabel, risk, riskPct, rulesById, statusLabel, statusTone, userName } from "@/lib/derive";

export function FlagHeader({ flag, status, scene }: { flag: Flag; status: FlagStatus; scene?: boolean }) {
  const r = risk(flag);
  const Title = scene ? "p" : "h1";
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[12.5px] text-fg-muted">{flag.id}</span>
        <StatusPill status={statusLabel[status]} tone={statusTone[status]} />
        <Badge>{patternLabel[flag.pattern]}</Badge>
        <SyntheticBadge />
      </div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <Title className="max-w-3xl text-balance text-[20px] font-medium leading-snug tracking-tight text-fg">{flag.title}</Title>
        <RiskMeter r={r} />
      </div>
      <dl className="flex flex-wrap gap-x-6 gap-y-1.5 text-[13px]">
        <div className="flex gap-1.5">
          <dt className="text-fg-muted">Who</dt>
          <dd className="text-fg-2">
            {flag.user ? userName(flag.user) : "Unresolved"} <span className="font-mono text-[12px] text-fg-muted">({flag.account})</span>
          </dd>
        </div>
        <div className="flex gap-1.5">
          <dt className="text-fg-muted">Sample</dt>
          <dd className="text-fg-2">{flag.sample}</dd>
        </div>
        <div className="flex gap-1.5">
          <dt className="text-fg-muted">Detected</dt>
          <dd className="tabular text-fg-2">{fmtDateTime(flag.detectedAt)} UTC</dd>
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          <dt className="sr-only">Systems</dt>
          {flag.systems.map((s) => (
            <dd key={s}>
              <SystemTag id={s} />
            </dd>
          ))}
        </div>
      </dl>
    </div>
  );
}
/** Why the flag fired: plain-words explanation, rule chips with evidence, and the score split. */
export function ExplanationPanel({
  flag,
  lit = flag.rulesFired.length,
  explanation,
}: {
  flag: Flag;
  lit?: number;
  explanation?: ReactNode;
}) {
  const r = risk(flag);
  return (
    <div className="grid gap-3">
      <p className="text-[13.5px] leading-relaxed text-fg-2">{explanation ?? flag.explanation ?? flag.summary}</p>
      <ul className="grid gap-2">
        {flag.rulesFired.map((id, i) => {
          const rule = rulesById.get(id);
          const on = i < lit;
          return (
            <li
              key={id}
              className={cn(
                "grid gap-0.5 rounded-md border px-3 py-2 transition-colors duration-300",
                on ? "border-line-strong bg-bg-subtle" : "border-line opacity-40",
              )}
            >
              <span className="flex items-start gap-2">
                <Badge tone={on ? "danger" : "neutral"} mono className="shrink-0">
                  {id}
                </Badge>
                <span className="min-w-0 flex-1 text-[13px] font-medium leading-5 text-fg">{rule?.name}</span>
                <span className="shrink-0 font-mono text-[11px] leading-5 text-fg-muted" title="Rule weight">
                  w {rule?.weight.toFixed(2)}
                </span>
              </span>
              <span className="text-[12.5px] text-fg-muted">{flag.ruleEvidence?.[id] ?? rule?.description}</span>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-[12.5px] text-fg-muted">
        <span>
          Rules <span className="tabular text-fg">{riskPct(r.rulePart)}</span> + model{" "}
          <span className="tabular text-fg">{riskPct(r.modelPart)}</span> = risk{" "}
          <span className="tabular font-medium text-fg">{riskPct(r.risk)}</span>
        </span>
        <RiskLegend />
      </div>
    </div>
  );
}
export function SimilarCases({ ids, reveal = ids.length, linked = true }: { ids: string[]; reveal?: number; linked?: boolean }) {
  if (ids.length === 0) return <p className="text-[13px] text-fg-muted">No similar past cases.</p>;
  return (
    <ul className="grid gap-2">
      {ids.slice(0, reveal).map((id) => {
        const c = casesById.get(id);
        if (!c) return null;
        const body = (
          <>
            <span className="flex items-center justify-between gap-2">
              <span className="font-mono text-[12px] text-fg-muted">{c.id}</span>
              <StatusPill status={c.status} tone={c.status === "Closed" ? "neutral" : "info"} />
            </span>
            <span className="text-[13px] font-medium text-fg">{c.title}</span>
            {c.outcome ? <span className="text-[12.5px] text-fg-muted">{c.outcome}</span> : null}
          </>
        );
        return (
          <li key={id}>
            {linked ? (
              <Link
                href={`/app/cases/${c.id}/`}
                className="grid gap-1 rounded-md border border-line px-3 py-2 hover:border-line-strong hover:bg-surface-2"
              >
                {body}
              </Link>
            ) : (
              <div className="grid gap-1 rounded-md border border-line px-3 py-2">{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
