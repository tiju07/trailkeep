"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Bot, Check, PenLine, RotateCcw } from "lucide-react";
import { Badge, Button, Callout, PageHeader, StatusPill, Table, TBody, TD, TH, THead, TR } from "@/design-system";
import { ExcerptCard, ExistenceChecked, Panel, SimulatedNote, SyntheticBadge, SystemTag } from "@/components/app/ui";
import { cases } from "@/fixtures/cases";
import { flagsById } from "@/fixtures/flags";
import { excerptsById } from "@/fixtures/regulations";
import type { CaseRecord, CaseStatus, EvidenceItem, ReportSection } from "@/fixtures/types";
import { QA_HEAD_ID } from "@/fixtures/world";
import { checkCitation, fmtDate, fmtDateTime, userName, usersById } from "@/lib/derive";
import { useSimulatedAction } from "@/lib/simulate";
import { approveCase, useDemo } from "@/lib/store";
import { SignatureDialog } from "./Signature";
import { Manifestation } from "./parts/signature";
import { AgentBanner, AgentSteps, CapaTable, CitationChip, HypothesisCard, caseTone } from "./parts/case";

export function EvidenceTable({ evidence, flagId }: { evidence: EvidenceItem[]; flagId?: string }) {
  return (
    <Table>
      <THead>
        <tr>
          <TH className="w-14">Ref</TH>
          <TH>Evidence</TH>
          <TH className="hidden @3xl:table-cell">System</TH>
          <TH className="hidden @3xl:table-cell">Event</TH>
        </tr>
      </THead>
      <TBody>
        {evidence.map((e) => (
          <TR key={e.id} id={`evidence-${e.id}`}>
            <TD mono className="text-fg">
              {e.id}
            </TD>
            <TD className="text-[13px]">
              {e.summary}
              <span className="mt-0.5 block @3xl:hidden">
                <SystemTag id={e.system} />
              </span>
            </TD>
            <TD className="hidden @3xl:table-cell">
              <SystemTag id={e.system} />
            </TD>
            <TD className="hidden font-mono text-[12px] @3xl:table-cell">
              {flagId ? (
                <Link href={`/app/exceptions/${flagId}/`} className="text-fg-2 underline-offset-2 hover:text-fg hover:underline">
                  {e.eventId}
                </Link>
              ) : (
                e.eventId
              )}
            </TD>
          </TR>
        ))}
      </TBody>
    </Table>
  );
}

export function ReportDraft({ sections, onCite }: { sections: ReportSection[]; onCite?: (id: string) => void }) {
  return (
    <div className="grid gap-4">
      {sections.map((s) => (
        <section key={s.heading} className="grid gap-1.5">
          <h3 className="text-[13.5px] font-medium text-fg">{s.heading}</h3>
          <p className="text-[13.5px] leading-relaxed text-fg-2">{s.body}</p>
          <div className="flex flex-wrap gap-1.5">
            {s.citationIds.map((c) => (
              <CitationChip key={c} id={c} onOpen={onCite} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

/** Opens one cited excerpt with its source and the existence check. Native <dialog>. */
function CitationDialog({ id, onClose }: { id: string | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const ex = id ? excerptsById.get(id) : undefined;
  const check = id ? checkCitation(id) : null;
  useEffect(() => {
    const d = ref.current;
    if (id && d && !d.open) d.showModal();
  }, [id]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label="Citation"
      className="m-auto w-[min(560px,calc(100vw-24px))] rounded-xl border border-line bg-surface p-0 shadow-pop backdrop:bg-[var(--overlay)]"
    >
      {ex && check ? (
        <div className="grid gap-3 p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[16px] font-medium text-fg">Citation</h2>
            <ExistenceChecked ok={check.ok} />
          </div>
          <ExcerptCard ex={ex} checked={check.ok} />
          <p className="text-[12.5px] text-fg-muted">
            Existence checked means this passage is in the knowledge base under this id. The agent cannot cite anything that is not. Quotes
            were compared word for word with the public source on {ex.verifiedOn}.
          </p>
          <div className="flex justify-end">
            <Button variant="outline" onClick={() => ref.current?.close()}>
              Close
            </Button>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}

function AgentRun({ c }: { c: CaseRecord & { agent: NonNullable<CaseRecord["agent"]> } }) {
  const demo = useDemo();
  const approval = demo.caseApproval[c.id];
  const [cite, setCite] = useState<string | null>(null);
  const [replay, setReplay] = useState<number[] | undefined>(undefined);
  const [signOpen, setSignOpen] = useState(false);
  const sim = useSimulatedAction(0);
  const qa = usersById.get(QA_HEAD_ID);
  const flagId = c.flagIds[0];

  const runReplay = () =>
    sim.run(async () => {
      // ponytail: fixed 3 s scripted replay of the stored run; the real agent would stream step events
      const steps = c.agent.steps.length;
      const t0 = performance.now();
      await new Promise<void>((done) => {
        const tick = () => {
          const k = Math.min(1, (performance.now() - t0) / 3000) * steps;
          setReplay(Array.from({ length: steps }, (_, i) => Math.max(0, Math.min(1, k - i))));
          if (k < steps) requestAnimationFrame(tick);
          else done();
        };
        requestAnimationFrame(tick);
      });
      setReplay(undefined);
    });

  return (
    <div className="grid gap-4 @4xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="grid min-w-0 content-start gap-4">
        <AgentBanner />
        <Panel title="Hypotheses" action={<span className="text-[12px] text-fg-muted">Supporting and contradicting evidence</span>}>
          <div className="grid gap-3">
            {c.agent.hypotheses.map((h) => (
              <HypothesisCard key={h.id} h={h} onCite={setCite} />
            ))}
          </div>
        </Panel>
        <Panel title="Evidence" action={<SyntheticBadge />} bodyClassName="p-0 [&>div]:rounded-none [&>div]:border-0">
          <EvidenceTable evidence={c.agent.evidence} flagId={flagId} />
        </Panel>
        <Panel title="Draft report" action={<Badge tone="accent">Draft for QA</Badge>}>
          <ReportDraft sections={c.agent.report} onCite={setCite} />
        </Panel>
        <Panel title="CAPA" bodyClassName="p-0 [&>div]:rounded-none [&>div]:border-0">
          <CapaTable capa={c.agent.capa} approved={!!approval} />
        </Panel>
      </div>
      <div className="grid content-start gap-4">
        <Panel
          title="Agent run"
          action={
            <Button
              variant="ghost"
              size="sm"
              onClick={runReplay}
              disabled={sim.state === "running"}
              leading={<RotateCcw className="size-3.5" aria-hidden />}
            >
              Replay
            </Button>
          }
        >
          <AgentSteps steps={c.agent.steps} progress={replay} />
          {sim.state === "done" ? <SimulatedNote className="mt-3">Replayed the stored run. No model was called.</SimulatedNote> : null}
        </Panel>
        <Panel title="QA approval">
          {approval && !signOpen ? (
            <div className="grid gap-3">
              <p className="flex items-center gap-2 text-[13.5px] font-medium text-success">
                <Check className="size-4" aria-hidden /> Report and CAPA approved
              </p>
              {qa ? <Manifestation signer={qa} at={approval.at} meaning={approval.meaning} /> : null}
              <SimulatedNote />
            </div>
          ) : (
            <div className="grid gap-3">
              <p className="text-[13px] text-fg-2">
                Nothing the agent drafted takes effect until the QA head signs it. In this demo you can sign as the QA head.
              </p>
              <Button leading={<PenLine className="size-4" aria-hidden />} onClick={() => setSignOpen(true)}>
                Approve as QA head
              </Button>
            </div>
          )}
        </Panel>
        <p className="flex items-start gap-2 text-[12px] text-fg-muted">
          <Bot className="mt-0.5 size-3.5 shrink-0" aria-hidden /> The agent run is stored fixture data. In the full design it runs on an
          on-premises model.
        </p>
      </div>
      <CitationDialog id={cite} onClose={() => setCite(null)} />
      {qa ? (
        <SignatureDialog
          open={signOpen}
          onClose={() => setSignOpen(false)}
          signer={qa}
          meaning="Approval. I approve this investigation report and CAPA plan."
          reason="Evidence and citations reviewed. Hypothesis H1 accepted."
          title="Approve investigation"
          onSigned={(sig) => approveCase(c.id, sig)}
        />
      ) : null}
    </div>
  );
}

export function CaseView({ c }: { c: CaseRecord }) {
  const demo = useDemo();
  const approved = !!demo.caseApproval[c.id];
  const status: CaseStatus = approved ? "CAPA in progress" : c.status;
  return (
    <div className="grid gap-5">
      <Link href="/app/cases/" className="inline-flex w-fit items-center gap-1.5 text-[13px] text-fg-muted hover:text-fg">
        <ArrowLeft className="size-3.5" aria-hidden /> Cases
      </Link>
      <div className="grid gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[12.5px] text-fg-muted">{c.id}</span>
          <StatusPill status={status} tone={caseTone[status]} />
          <SyntheticBadge />
        </div>
        <h1 className="text-balance text-[20px] font-medium leading-snug tracking-tight text-fg">{c.title}</h1>
        <p className="max-w-3xl text-[13.5px] text-fg-2">{c.summary}</p>
        <dl className="flex flex-wrap gap-x-6 gap-y-1 text-[13px]">
          <div className="flex gap-1.5">
            <dt className="text-fg-muted">Owner</dt>
            <dd>{userName(c.owner)}</dd>
          </div>
          <div className="flex gap-1.5">
            <dt className="text-fg-muted">Opened</dt>
            <dd className="tabular">{fmtDateTime(c.opened)} UTC</dd>
          </div>
          {c.closed ? (
            <div className="flex gap-1.5">
              <dt className="text-fg-muted">Closed</dt>
              <dd className="tabular">{fmtDateTime(c.closed)} UTC</dd>
            </div>
          ) : null}
          {c.flagIds.length ? (
            <div className="flex gap-1.5">
              <dt className="text-fg-muted">Flags</dt>
              <dd className="flex gap-2">
                {c.flagIds.map((f) => (
                  <Link key={f} href={`/app/exceptions/${f}/`} className="font-mono text-[12.5px] underline-offset-2 hover:underline">
                    {f}
                  </Link>
                ))}
              </dd>
            </div>
          ) : null}
        </dl>
      </div>
      {c.agent ? (
        <AgentRun c={c as CaseRecord & { agent: NonNullable<CaseRecord["agent"]> }} />
      ) : (
        <div className="grid max-w-3xl gap-4">
          {c.outcome ? (
            <Panel title="Outcome">
              <p className="text-[13.5px] text-fg-2">{c.outcome}</p>
            </Panel>
          ) : null}
          {c.flagIds.map((f) => {
            const fl = flagsById.get(f);
            return fl ? (
              <Panel key={f} title={`Linked flag ${f}`}>
                <p className="text-[13.5px] text-fg-2">{fl.summary}</p>
              </Panel>
            ) : null;
          })}
          <Callout tone="info">
            This case is summarised in the demo dataset. A full agent run, with hypotheses, citations and a draft CAPA, is included for{" "}
            <Link href="/app/cases/CASE-031/" className="underline underline-offset-2">
              CASE-031
            </Link>
            .
          </Callout>
        </div>
      )}
    </div>
  );
}

export function CaseList() {
  const demo = useDemo();
  return (
    <div className="grid gap-4">
      <PageHeader title="Cases" description="Investigations opened from confirmed or escalated flags." />
      <Table>
        <THead>
          <tr>
            <TH className="w-24">Case</TH>
            <TH>Title</TH>
            <TH className="hidden @3xl:table-cell">Owner</TH>
            <TH className="hidden @3xl:table-cell">Opened</TH>
            <TH className="w-44">Status</TH>
          </tr>
        </THead>
        <TBody>
          {cases.map((c) => {
            const st: CaseStatus = demo.caseApproval[c.id] ? "CAPA in progress" : c.status;
            return (
              <TR key={c.id}>
                <TD mono>{c.id}</TD>
                <TD className="text-[13.5px]">
                  <Link href={`/app/cases/${c.id}/`} className="font-medium text-fg hover:underline">
                    {c.title}
                  </Link>
                  <span className="block text-[12px] text-fg-muted @3xl:hidden">
                    {userName(c.owner)}, opened {fmtDate(c.opened)}
                  </span>
                </TD>
                <TD className="hidden text-[13px] @3xl:table-cell">{userName(c.owner)}</TD>
                <TD className="hidden whitespace-nowrap text-[13px] tabular @3xl:table-cell">{fmtDate(c.opened)}</TD>
                <TD>
                  <StatusPill status={st} tone={caseTone[st]} />
                </TD>
              </TR>
            );
          })}
        </TBody>
      </Table>
    </div>
  );
}
