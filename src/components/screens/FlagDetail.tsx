"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, FolderSearch, Info } from "lucide-react";
import { Callout, cn } from "@/design-system";
import { ExcerptCard, Panel, SyntheticBadge } from "@/components/app/ui";
import { casesById } from "@/fixtures/cases";
import { flags } from "@/fixtures/flags";
import { excerptsById } from "@/fixtures/regulations";
import type { Flag } from "@/fixtures/types";
import { REVIEWER_ID } from "@/fixtures/world";
import { alignedEvents, statusLabel, usersById, type AlignedEvent } from "@/lib/derive";
import { signFlagDecision, useDemo } from "@/lib/store";
import { EvidenceTimeline } from "./EvidenceTimeline";
import { DecisionPanel } from "./Signature";
import { ExplanationPanel, FlagHeader, SimilarCases } from "./parts/flag";

export function RawRows({
  events,
  selectedId,
  onSelect,
}: {
  events: AlignedEvent[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
}) {
  return (
    <div
      className="max-h-[360px] overflow-auto rounded-md border border-line bg-bg-subtle"
      tabIndex={0}
      role="region"
      aria-label="Raw export rows"
    >
      <ol className="min-w-max font-mono text-[11.5px] leading-6">
        {events.map((e) => (
          <li key={e.id}>
            <button
              type="button"
              onClick={() => onSelect?.(e.id)}
              aria-pressed={e.id === selectedId}
              className={cn(
                "grid w-full grid-cols-[72px_88px_auto] gap-3 px-3 text-left hover:bg-surface-2",
                e.highlight && "bg-danger-soft text-fg",
                e.id === selectedId && "outline-2 -outline-offset-2 outline-accent",
              )}
            >
              <span className={e.highlight ? "font-medium text-danger" : "text-fg-muted"}>{e.highlight ? "FLAGGED" : ""}</span>
              <span className={e.highlight ? "text-fg-2" : "text-fg-muted"}>{e.system}</span>
              <span className="whitespace-pre text-fg-2">{e.raw}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function FlagDetail({ flag }: { flag: Flag }) {
  const demo = useDemo();
  const status = demo.flagStatus[flag.id] ?? flag.status;
  const signer = usersById.get(REVIEWER_ID);
  const timeline = useMemo(() => (flag.eventIds ? alignedEvents(flag.eventIds) : null), [flag.eventIds]);
  const [selected, setSelected] = useState<string | null>(null);
  const idx = flags.findIndex((f) => f.id === flag.id);
  const linkedCase = flag.caseId ? casesById.get(flag.caseId) : undefined;

  return (
    <div className="grid gap-5">
      <Link href="/app/exceptions/" className="inline-flex w-fit items-center gap-1.5 text-[13px] text-fg-muted hover:text-fg">
        <ArrowLeft className="size-3.5" aria-hidden /> Exceptions
      </Link>
      <FlagHeader flag={flag} status={status} />
      <div className="grid gap-4 @4xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid min-w-0 content-start gap-4">
          {timeline ? (
            <>
              <Panel
                title="Evidence timeline across systems"
                action={<span className="text-[12px] text-fg-muted">{timeline.events.length} events, aligned time (UTC)</span>}
              >
                <EvidenceTimeline events={timeline.events} alignments={timeline.alignments} selectedId={selected} onSelect={setSelected} />
              </Panel>
              <Panel title="Raw rows from each export" action={<SyntheticBadge />}>
                <RawRows events={timeline.events} selectedId={selected} onSelect={setSelected} />
                <p className="mt-2 text-[12px] text-fg-muted">
                  Original lines, in each system&apos;s own format. Select a row or a timeline marker to match them.
                </p>
              </Panel>
            </>
          ) : (
            <Panel title="Evidence summary">
              <p className="text-[13.5px] leading-relaxed text-fg-2">{flag.summary}</p>
              <Callout tone="info" className="mt-3">
                This flag is summarised in the demo dataset. Full cross-system timelines are included for{" "}
                {flags
                  .filter((f) => f.eventIds)
                  .map((f, i, arr) => (
                    <span key={f.id}>
                      <Link className="underline underline-offset-2" href={`/app/exceptions/${f.id}/`}>
                        {f.id}
                      </Link>
                      {i < arr.length - 2 ? ", " : i === arr.length - 2 ? " and " : ""}
                    </span>
                  ))}
                .
              </Callout>
            </Panel>
          )}
          <Panel title="Relevant regulations" action={<span className="text-[12px] text-fg-muted">From the knowledge base</span>}>
            <div className="grid gap-3">
              {flag.regulationIds.map((id) => {
                const ex = excerptsById.get(id);
                return ex ? <ExcerptCard key={id} ex={ex} /> : null;
              })}
            </div>
          </Panel>
        </div>
        {/* On narrow screens the decision and the explanation come first; the evidence follows. */}
        <div className="order-first grid content-start gap-4 @4xl:order-none">
          <Panel title="Decision" id="decision">
            {signer ? (
              <DecisionPanel
                signer={signer}
                current={statusLabel[status]}
                signed={demo.flagSignature[flag.id]}
                onSigned={(d, sig) => signFlagDecision(flag.id, d, sig)}
              />
            ) : null}
          </Panel>
          <Panel title="Why it was flagged">
            <ExplanationPanel flag={flag} />
          </Panel>
          <Panel title="Similar past cases">
            <SimilarCases ids={flag.similarCaseIds} />
          </Panel>
          {linkedCase ? (
            <Link
              href={`/app/cases/${linkedCase.id}/`}
              className="flex items-center gap-3 rounded-lg border border-line bg-surface px-4 py-3 hover:border-line-strong"
            >
              <FolderSearch className="size-4 text-fg-muted" aria-hidden />
              <span className="grid">
                <span className="text-[13px] font-medium text-fg">Investigation {linkedCase.id}</span>
                <span className="text-[12px] text-fg-muted">{linkedCase.status}</span>
              </span>
            </Link>
          ) : null}
          <p className="flex items-start gap-2 text-[12px] text-fg-muted">
            <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden /> Flag {idx + 1} of {flags.length} in the demo dataset. Model scores are
            simulated.
          </p>
        </div>
      </div>
    </div>
  );
}
