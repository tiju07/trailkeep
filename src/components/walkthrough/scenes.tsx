"use client";

import type { CSSProperties, ReactNode } from "react";
import { Loader2, PenLine, ShieldCheck } from "lucide-react";
import { AppShell, Appear, Badge, Callout, Cursor, Ring, Typing, count, cn, seg, typedEnd, type SceneContext, type WalkthroughScene, type Waypoint } from "@/design-system";
import { ExcerptCard, Panel, SimulatedNote } from "@/components/app/ui";
import { NAV } from "@/components/app/nav";
import { AgentBanner, AgentSteps, CapaTable, CitationChip, HypothesisCard } from "@/components/screens/parts/case";
import { DashboardStats, dashboardCounts } from "@/components/screens/parts/dashboard";
import { ClockNote, TimelineLanes, TimelineLegend, TimelineList } from "@/components/screens/EvidenceTimeline";
import { QueueCards, QueueTable } from "@/components/screens/parts/queue";
import { ExplanationPanel, FlagHeader, SimilarCases } from "@/components/screens/parts/flag";
import { ChainStrip, TAMPER_SEQ, TAMPER_TEXT, short } from "@/components/screens/parts/audit";
import { GapTable, ObservationChart } from "@/components/screens/parts/readiness";
import { DecisionForm, Manifestation, SignatureForm, decisionMeaning } from "@/components/screens/parts/signature";
import { casesById } from "@/fixtures/cases";
import { flagsById } from "@/fixtures/flags";
import type { GapStatus } from "@/fixtures/readiness";
import { excerptsById } from "@/fixtures/regulations";
import type { CaseRecord, Flag } from "@/fixtures/types";
import { QA_HEAD_ID, REVIEWER_ID } from "@/fixtures/world";
import { alignedEvents, byRisk, fmtDateTime, usersById } from "@/lib/derive";
import type { ChainEntry, LinkStatus } from "@/lib/hashchain";
import { TARGETS, type TargetKey } from "./targets";

/* Walkthrough scenes. Every scene is a pure function of `t` that renders the real screen components
 * with fixture data. Cursor targets come from ./targets.ts, measured from these same elements by
 * scripts/measure-scenes.ts. Storyboard: docs/WALKTHROUGH.md. */

export type ChainDemo = { entries: ChainEntry[]; intact: LinkStatus[]; tampered: LinkStatus[]; tamperedEntries: ChainEntry[] };

const f412 = flagsById.get("FLG-0412") as Flag;
const timeline = alignedEvents(f412.eventIds ?? []);
const c031 = casesById.get("CASE-031") as CaseRecord & { agent: NonNullable<CaseRecord["agent"]> };
const reviewer = usersById.get(REVIEWER_ID)!;
const qaHead = usersById.get(QA_HEAD_ID)!;
const SIGNED_AT = "2026-10-22T09:14:05Z";
const APPROVED_AT = "2026-10-22T11:02:40Z";
const REASON = "Trial injections, then re-integration across the limit. Data integrity concern.";
const SHORT_EXPLANATION = "Vial 12 was injected twice before the official run. The assay was re-integrated four times until it passed, and a later injection was deleted.";

const QUEUE_IDS = ["FLG-0394", "FLG-0398", "FLG-0404", "FLG-0407", "FLG-0405", "FLG-0412"];
const queueStart = QUEUE_IDS.map((id) => flagsById.get(id) as Flag);
const queueSorted = byRisk(queueStart);
const COMPACT_LIST_IDS = new Set(["ev-412-03", "ev-412-04", "ev-412-05", "ev-412-17", "ev-412-20", "ev-412-21", "ev-412-22"]);

const at = (k: TargetKey, compact: boolean) => TARGETS[compact ? "compact" : "desktop"][k];
/** Cursor waypoint on a measured target. */
const wp = (t: number, k: TargetKey, compact: boolean, click?: boolean): Waypoint => ({ t, ...at(k, compact), ...(click ? { click: true } : {}) });

/* ── Frame ───────────────────────────────────────────────────────────── */

const crumbs: Record<string, string> = { dashboard: "Dashboard", exceptions: "Exceptions", cases: "Cases", readiness: "Readiness", audit: "Audit log" };

function Frame({ ctx, active, crumb, children }: { ctx: SceneContext; active: string; crumb?: string; children: ReactNode }) {
  return (
    <AppShell
      brand="IntegrityDesk"
      nav={NAV}
      activeId={active}
      compact={ctx.compact}
      footer={
        <div className="grid gap-0.5 rounded-md border border-line bg-surface px-3 py-2">
          <span className="text-[12px] font-medium text-fg">{reviewer.name}</span>
          <span className="text-[11px] text-fg-muted">{reviewer.role}</span>
        </div>
      }
      topbar={
        <div className="flex w-full items-center justify-between text-[13px]">
          <span className="text-fg-muted">
            Northgate Labs Unit 3 <span className="text-fg-faint">/</span> <span className="text-fg">{crumb ?? crumbs[active]}</span>
          </span>
          <Badge mono>Synthetic data</Badge>
        </div>
      }
    >
      <div className={cn("@container relative h-full overflow-hidden", ctx.compact ? "p-3.5" : "p-5")}>{children}</div>
    </AppShell>
  );
}

/* ── 1. Review by exception ──────────────────────────────────────────── */

function QueueView({ t, compact, sortK, ringAt }: { t: number; compact: boolean; sortK: number; ringAt?: number }) {
  const rowH = compact ? 118 : 75;
  const items = compact ? queueSorted.slice(0, 4) : queueSorted;
  // Rows render in risk order and start offset to where they sat in detection order, then slide into place.
  const style = (f: Flag, i: number): CSSProperties => ({ transform: `translateY(${(queueStart.indexOf(f) - i) * rowH * (1 - sortK)}px)` });
  const selected = ringAt !== undefined && t >= ringAt ? "FLG-0412" : null;
  return (
    <div className="relative">
      {compact ? (
        <div className="grid gap-2">
          {items.map((f, i) => (
            <div key={f.id} style={style(f, i)}>
              <QueueCards items={[f]} selectedId={selected} static />
            </div>
          ))}
        </div>
      ) : (
        <QueueTable items={items} selectedId={selected} rowStyle={style} static />
      )}
      {ringAt !== undefined ? <Ring t={t} at={ringAt} className={compact ? "bottom-auto h-[110px]" : "top-[38px] bottom-auto h-[75px]"} /> : null}
    </div>
  );
}

function scene1(ctx: SceneContext) {
  const { t, compact } = ctx;
  const c = dashboardCounts();
  const k = seg(t, 0, 1000);
  const counts = { ...c, open: c.open * k, high: c.high * k, reviewedToday: c.reviewedToday * k, openCases: c.openCases * k };
  return (
    <>
      <Frame ctx={ctx} active="dashboard">
        <div className="grid gap-4">
          <DashboardStats c={counts} />
          <Appear t={t} at={500}>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[13px] font-medium text-fg">Exception queue</span>
              <span className="text-[12px] text-fg-muted">{t < 1800 ? "Newest last" : "Sorted by risk"}</span>
            </div>
            <QueueView t={t} compact={compact} sortK={seg(t, 1800, 2800)} ringAt={3000} />
          </Appear>
        </div>
      </Frame>
      <Cursor t={t} path={[{ ...at("queueTop", compact), x: at("queueTop", compact).x + 160, y: at("queueTop", compact).y + 120, t: 3200 }, wp(4200, "queueTop", compact)]} />
    </>
  );
}

/* ── 2. See all systems at once ──────────────────────────────────────── */

function scene2(ctx: SceneContext) {
  const { t, compact } = ctx;
  const list = compact ? timeline.events.filter((e) => COMPACT_LIST_IDS.has(e.id)) : timeline.events;
  const reveal = Math.floor(count(t, 1000, 6000, 0, list.length, (x) => x));
  const align = timeline.alignments[0];
  return (
    <>
      <Frame ctx={ctx} active="exceptions" crumb="FLG-0412">
        {t < 600 ? (
          <div className="grid gap-4">
            <DashboardStats c={dashboardCounts()} />
            <div>
              <div className="mb-2 h-[22px]" />
              <QueueView t={t} compact={compact} sortK={1} ringAt={0} />
            </div>
          </div>
        ) : (
          <Appear t={t} at={600} className={cn("grid", compact ? "gap-3" : "gap-4")}>
            {compact ? (
              <div className="grid gap-1">
                <span className="font-mono text-[12px] text-fg-muted">FLG-0412</span>
                <p className="text-[16px] font-medium leading-snug text-fg">{f412.title}</p>
              </div>
            ) : (
              <FlagHeader flag={f412} status="open" scene />
            )}
            {align ? (
              <Appear t={t} at={6200} y={6}>
                <div data-demo="clock-note">
                  <ClockNote a={align} />
                </div>
              </Appear>
            ) : null}
            <div className="relative">
              {compact ? (
                <TimelineList events={list} alignments={timeline.alignments} reveal={reveal} />
              ) : (
                <>
                  <TimelineLanes events={timeline.events} alignments={timeline.alignments} reveal={reveal} />
                  <Ring t={t} at={6400} className="left-0 top-[92px] h-[64px] w-[112px]" />
                  <TimelineLegend />
                </>
              )}
            </div>
          </Appear>
        )}
      </Frame>
      <Cursor t={t} path={[wp(0, "queueTop", compact), wp(300, "queueTop", compact, true), { ...at("queueTop", compact), t: 5600 }, wp(6600, "clockNote", compact)]} />
    </>
  );
}

/* ── 3. Explained, not a black box ───────────────────────────────────── */

function scene3(ctx: SceneContext) {
  const { t, compact } = ctx;
  const lit = Math.floor(count(t, 600, 2600, 0, f412.rulesFired.length, (x) => x));
  const similar = t >= 3500 ? 2 : t >= 3000 ? 1 : 0;
  const explanation = <Typing text={SHORT_EXPLANATION} t={t} start={200} cps={60} />;
  if (compact) {
    return (
      <Frame ctx={ctx} active="exceptions" crumb="FLG-0412">
        <Appear t={t} at={0} until={2900} className="absolute inset-3.5">
          <Panel title="Why it was flagged">
            <ExplanationPanel flag={f412} lit={lit} explanation={explanation} />
          </Panel>
        </Appear>
        <Appear t={t} at={2950} className="absolute inset-3.5 grid content-start gap-3">
          <Panel title="Why it was flagged">
            <p className="text-[13px] leading-relaxed text-fg-2">{SHORT_EXPLANATION}</p>
            <p className="mt-2 font-mono text-[11.5px] text-danger">{f412.rulesFired.join("  ")}</p>
          </Panel>
          <Panel title="Similar past cases">
            <SimilarCases ids={f412.similarCaseIds} reveal={similar} linked={false} />
          </Panel>
        </Appear>
      </Frame>
    );
  }
  return (
    <Frame ctx={ctx} active="exceptions" crumb="FLG-0412">
      <div className="grid grid-cols-[minmax(0,1fr)_300px] gap-4">
        <Panel title="Why it was flagged">
          <ExplanationPanel flag={f412} lit={lit} explanation={explanation} />
        </Panel>
        <Panel title="Similar past cases">
          <SimilarCases ids={f412.similarCaseIds} reveal={similar} linked={false} />
        </Panel>
      </div>
    </Frame>
  );
}

/* ── 4. Sign the decision ────────────────────────────────────────────── */

function scene4(ctx: SceneContext, signed: ChainEntry | null) {
  const { t, compact } = ctx;
  const decision = t >= 900 ? "confirmed" : null;
  const reasonEnd = typedEnd(REASON, 1100, 48);
  const dialog = t >= 3500;
  const state = t >= 5700 ? "done" : t >= 5100 ? "running" : "idle";
  const dots = Math.floor(count(t, 4000, 4800, 0, 10, (x) => x));
  const done = t >= 6300;
  const signedView = (
    <div className="grid gap-3">
      <p className="flex items-center gap-2 text-[13.5px] font-medium text-fg">
        <ShieldCheck className="size-4 text-success" aria-hidden /> Decision signed
      </p>
      <Manifestation signer={reviewer} at={SIGNED_AT} meaning={decisionMeaning.confirmed} />
      <p className="text-[13px] text-fg-2">Reason: {REASON}</p>
    </div>
  );
  const form = done ? (
    signedView
  ) : (
    <DecisionForm
      decision={decision}
      pressed={t >= 900 && t < 1050 ? "confirmed" : null}
      reasonSlot={
        <div className="grid gap-1.5">
          <span className="text-[13px] font-medium text-fg">Reason (required)</span>
          <p className={cn("min-h-[72px] rounded-md border px-3 py-2 text-[13px] leading-6 text-fg", t >= 1100 && t < reasonEnd + 300 ? "border-accent shadow-[0_0_0_3px_var(--accent-ring)]" : "border-line-strong")}>
            {t >= 1100 ? <Typing text={REASON} t={t} start={1100} cps={48} /> : <span className="text-fg-faint">Why are you making this decision?</span>}
          </p>
        </div>
      }
      submit={
        <span data-demo="sign-decision" className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-md bg-accent text-sm font-medium text-accent-fg">
          <PenLine className="size-4" aria-hidden /> Sign decision
        </span>
      }
    />
  );
  return (
    <>
      <Frame ctx={ctx} active="exceptions" crumb="FLG-0412">
        {compact ? (
          <div className="grid gap-3">
            <FlagHeader flag={f412} status={t >= 5700 ? "confirmed" : "open"} scene />
            <Panel title="Decision">{form}</Panel>
          </div>
        ) : (
          <div className="grid grid-cols-[minmax(0,1fr)_360px] gap-4">
            <div className="grid content-start gap-4">
              <FlagHeader flag={f412} status={t >= 5700 ? "confirmed" : "open"} scene />
              <Panel title="Why it was flagged">
                <p className="text-[13.5px] leading-relaxed text-fg-2">{f412.explanation}</p>
              </Panel>
            </div>
            <Panel title="Decision">{form}</Panel>
          </div>
        )}
        {dialog && t < 6300 ? (
          <div className={cn("absolute inset-0 z-10 flex justify-center bg-[var(--overlay)]", compact ? "items-end" : "items-center")} style={{ opacity: seg(t, 3500, 3800) * (1 - seg(t, 6000, 6300)) }}>
            <div className={cn("grid gap-4 border border-line bg-surface p-5 shadow-pop", compact ? "w-full rounded-t-xl" : "w-[460px] rounded-xl")} style={{ transform: `translateY(${(1 - seg(t, 3500, 3900)) * 16}px)` }}>
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-md border border-line bg-surface-2 text-fg">
                  <PenLine className="size-4" aria-hidden />
                </span>
                <div>
                  <p className="text-[16px] font-medium text-fg">Confirm flag</p>
                  <p className="text-[12.5px] text-fg-muted">Your signature is linked to this record.</p>
                </div>
              </div>
              <SignatureForm signer={reviewer} at={SIGNED_AT} meaning={decisionMeaning.confirmed} reason={REASON} password={dots} state={state} />
              {state !== "done" ? (
                <div className="flex justify-end gap-2">
                  <span className="inline-flex h-9 items-center rounded-md px-4 text-sm text-fg-2">Cancel</span>
                  <span data-demo="sign-submit" className="inline-flex h-9 items-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-accent-fg">
                    {state === "running" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
                    {state === "running" ? "Signing" : "Sign"}
                  </span>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
        <Appear t={t} at={6300} className={cn("absolute z-20", compact ? "inset-x-3.5 bottom-3.5" : "bottom-5 left-5 w-[440px]")}>
          <div className="grid gap-1 rounded-lg border border-success/40 bg-surface px-4 py-3 shadow-pop">
            <span className="label">New audit log record</span>
            <span className="flex flex-wrap items-baseline gap-x-2 text-[13px]">
              <span className="tabular text-fg-muted">#{signed?.seq ?? 21}</span>
              <span className="font-mono text-[12px] text-fg">flag.confirm</span>
              <span className="text-fg-2">FLG-0412 by {reviewer.name}</span>
            </span>
            <span className="font-mono text-[11.5px] text-fg-muted">sha256 {signed ? short(signed.hash) : "computing"} · prev {signed ? short(signed.prevHash) : ""}</span>
          </div>
        </Appear>
      </Frame>
      <Cursor
        t={t}
        path={[
          { ...at("confirm", compact), x: at("confirm", compact).x - 120, y: at("confirm", compact).y + 160, t: 300 },
          wp(800, "confirm", compact),
          wp(900, "confirm", compact, true),
          wp(2800, "signDecision", compact),
          wp(3200, "signDecision", compact, true),
          wp(4800, "signSubmit", compact),
          wp(5100, "signSubmit", compact, true),
          { ...at("signSubmit", compact), t: 6300 },
          { x: compact ? 300 : 380, y: compact ? 600 : 590, t: 7000 },
        ]}
      />
    </>
  );
}

/* ── 5. The investigation agent ──────────────────────────────────────── */

function scene5(ctx: SceneContext) {
  const { t, compact } = ctx;
  const steps = c031.agent.steps;
  const progress = steps.map((_, i) => seg(t, 400 + i * 1000, 1400 + i * 1000, (x) => x));
  const h1 = c031.agent.hypotheses[0]!;
  const h2 = c031.agent.hypotheses[1]!;
  const items = Math.floor(count(t, 4800, 6000, 0, h1.supporting.length + h1.contradicting.length, (x) => x));
  if (compact) {
    return (
      <Frame ctx={ctx} active="cases" crumb="CASE-031">
        <div className="grid gap-3">
          <AgentBanner />
          <div className="relative">
            <Appear t={t} at={0} until={4500}>
              <AgentSteps steps={steps} progress={progress} dense />
            </Appear>
            <Appear t={t} at={4600} className="absolute inset-x-0 top-0">
              <HypothesisCard h={h1} reveal={items} linked={false} />
            </Appear>
          </div>
        </div>
      </Frame>
    );
  }
  return (
    <Frame ctx={ctx} active="cases" crumb="CASE-031">
      <div className="grid grid-cols-[minmax(0,1fr)_300px] gap-4">
        <div className="grid content-start gap-3">
          <AgentBanner />
          <Appear t={t} at={4600}>
            <HypothesisCard h={h1} reveal={items} linked={false} />
          </Appear>
          <Appear t={t} at={6200}>
            <div className="flex items-center justify-between rounded-lg border border-line bg-surface px-4 py-3">
              <span className="text-[14px] font-medium text-fg">
                <span className="font-mono text-[12px] text-fg-muted">{h2.id}</span> {h2.title}
              </span>
              <Badge>{h2.likelihood}</Badge>
            </div>
          </Appear>
        </div>
        <Panel title="Agent run">
          <AgentSteps steps={steps} progress={progress} dense />
        </Panel>
      </div>
    </Frame>
  );
}

/* ── 6. Every citation is checked ────────────────────────────────────── */

function scene6(ctx: SceneContext) {
  const { t, compact } = ctx;
  const h1 = c031.agent.hypotheses[0]!;
  const ex = excerptsById.get("cfr211-194a")!;
  const capaN = Math.floor(count(t, 3000, 4200, 0, c031.agent.capa.length, (x) => x));
  const approved = t >= 5400;
  const chips = (
    <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2.5">
      <span className="mr-1 text-[12px] text-fg-muted">H1 cites</span>
      {h1.citationIds.map((c) => (
        <span key={c} data-demo={`cite-${c}`}>
          <CitationChip id={c} active={c === "cfr211-194a" && t >= 1000} />
        </span>
      ))}
    </div>
  );
  const approval = (
    <Panel title="QA approval">
      {approved ? (
        <div className="grid gap-2">
          <p className="flex items-center gap-2 text-[13px] font-medium text-success">
            <ShieldCheck className="size-4" aria-hidden /> Approved by {qaHead.name}
          </p>
          <p className="text-[12.5px] text-fg-muted">
            {fmtDateTime(APPROVED_AT, true)} UTC. Meaning: Approval of report and CAPA.
          </p>
        </div>
      ) : (
        <div className="grid gap-2">
          <p className="text-[12.5px] text-fg-2">Nothing the agent drafted takes effect until the QA head signs it.</p>
          <span data-demo="approve" className={cn("inline-flex h-9 items-center justify-center gap-2 rounded-md bg-accent text-sm font-medium text-accent-fg", t >= 4800 && "opacity-80")}>
            <PenLine className="size-4" aria-hidden /> Approve as QA head
          </span>
        </div>
      )}
    </Panel>
  );
  // Own container so the table picks its narrow layout inside a half-width column.
  const capa = (
    <div className="@container">
      <CapaTable capa={c031.agent.capa.slice(0, compact ? Math.min(capaN, 2) : capaN)} approved={approved} />
    </div>
  );
  return (
    <>
      <Frame ctx={ctx} active="cases" crumb="CASE-031">
        {compact ? (
          <div className="grid gap-3">
            {chips}
            <div className="relative">
              <Appear t={t} at={1200} until={2900}>
                <ExcerptCard ex={ex} checked />
              </Appear>
              <Appear t={t} at={3000} className="absolute inset-x-0 top-0 grid gap-3">
                {approval}
                {capa}
              </Appear>
            </div>
          </div>
        ) : (
          <div className="grid gap-4">
            {chips}
            <div className="grid grid-cols-2 gap-4">
              <div className="grid content-start gap-4">
                <Appear t={t} at={1200}>
                  <ExcerptCard ex={ex} checked />
                </Appear>
                <Appear t={t} at={2600}>{approval}</Appear>
              </div>
              <Appear t={t} at={2900}>
                {capa}
              </Appear>
            </div>
          </div>
        )}
      </Frame>
      <Cursor t={t} path={[{ ...at("cite", compact), x: at("cite", compact).x + 100, y: at("cite", compact).y + 140, t: 200 }, wp(800, "cite", compact), wp(1000, "cite", compact, true), wp(4400, "approve", compact), wp(4800, "approve", compact, true)]} />
    </>
  );
}

/* ── 7. Tamper-evident audit trail ───────────────────────────────────── */

function scene7(ctx: SceneContext, chain: ChainDemo | null) {
  const { t, compact } = ctx;
  if (!chain) return <Frame ctx={ctx} active="audit">{null}</Frame>;
  const n = chain.entries.length;
  const tampered = t >= 3400;
  const pass1 = Math.floor(count(t, 400, 2000, 0, n, (x) => x));
  const pass2 = Math.floor(count(t, 4400, 5000, 0, n, (x) => x));
  const states = (tampered ? chain.tampered : chain.intact).map((s, i, all) => {
    const shown = tampered ? (t >= 4300 ? i < pass2 : false) : i < pass1;
    if (!shown) return "unchecked" as const;
    const firstBad = all.findIndex((x) => x !== "ok");
    return firstBad >= 0 && i > firstBad ? ("after-break" as const) : s;
  });
  const entries = tampered ? chain.tamperedEntries : chain.entries;
  const rows = entries.filter((e) => e.seq >= TAMPER_SEQ - 1 && e.seq <= TAMPER_SEQ + 1).reverse();
  const verifying = (t >= 300 && t < 2000) || (t >= 4300 && t < 5000);
  return (
    <>
      <Frame ctx={ctx} active="audit">
        <div className="grid gap-4">
          <div className="grid gap-3 rounded-lg border border-line bg-surface p-4">
            <div className={cn("flex gap-3", compact ? "flex-col" : "items-center justify-between")}>
              <span className="text-[14px] font-medium text-fg">Chain of {n} records</span>
              <div className="flex flex-wrap items-center gap-3">
                <span data-demo="tamper" className="inline-flex items-center gap-2 text-[13px] text-fg-2">
                  <span className={cn("relative h-5 w-9 rounded-full transition-colors", tampered ? "bg-danger" : "bg-surface-3")}>
                    <span className={cn("absolute left-0.5 top-0.5 size-4 rounded-full bg-white shadow-xs transition-transform", tampered && "translate-x-4")} />
                  </span>
                  Silent edit to record {TAMPER_SEQ}
                </span>
                <span data-demo="verify" className="inline-flex h-9 items-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-accent-fg">
                  {verifying ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <ShieldCheck className="size-4" aria-hidden />}
                  {verifying ? "Verifying" : "Verify chain"}
                </span>
              </div>
            </div>
            <ChainStrip entries={entries} states={states} tamperedSeq={tampered ? TAMPER_SEQ : null} />
            {t >= 2100 && t < 3400 ? (
              <Callout tone="success" title="Chain intact">
                {n} records checked. Every hash recomputed with SHA-256.
              </Callout>
            ) : t >= 5200 ? (
              <Callout tone="danger" title={`Chain broken at record ${TAMPER_SEQ}`}>
                Its contents no longer match its stored hash. Records after it cannot be trusted until the break is investigated.
              </Callout>
            ) : (
              <div className="h-[62px]" />
            )}
          </div>
          <div className="overflow-hidden rounded-lg border border-line bg-surface">
            {rows.map((e) => {
              const edited = tampered && e.seq === TAMPER_SEQ;
              const bad = t >= 5000 && e.seq === TAMPER_SEQ;
              return (
                <div key={e.seq} className={cn("grid grid-cols-[32px_minmax(0,1fr)] gap-3 border-b border-line px-4 py-2.5 last:border-b-0", bad && "bg-danger-soft")}>
                  <span className="tabular text-[13px] text-fg-muted">{e.seq}</span>
                  <span className="min-w-0 text-[13px]">
                    <span className="font-mono text-[12px] text-fg">{e.action}</span> <span className="text-fg-2">{e.target}</span> <span className="text-fg-muted">by {e.actor}</span>
                    <span className={cn("block truncate text-[12.5px]", edited ? "font-medium text-danger" : "text-fg-muted")}>
                      {edited ? `${TAMPER_TEXT} (edited)` : e.detail}
                    </span>
                  </span>
                </div>
              );
            })}
          </div>
          {tampered ? <SimulatedNote>The edit exists only in this demo. The stored log is unchanged.</SimulatedNote> : null}
        </div>
      </Frame>
      <Cursor t={t} path={[{ ...at("verify", compact), x: at("verify", compact).x - 80, y: at("verify", compact).y + 120, t: 0 }, wp(250, "verify", compact), wp(300, "verify", compact, true), wp(3100, "tamper", compact), wp(3400, "tamper", compact, true), wp(4100, "verify", compact), wp(4300, "verify", compact, true)]} />
    </>
  );
}

/* ── 8. Be ready for inspection ──────────────────────────────────────── */

function scene8(ctx: SceneContext) {
  const { t, compact } = ctx;
  const n = Math.floor(count(t, 200, 1600, 0, compact ? 5 : 8, (x) => x));
  const hi: GapStatus[] | undefined = t >= 2000 ? ["Gap"] : undefined;
  return (
    <Frame ctx={ctx} active="readiness">
      {compact ? (
        <GapTable reveal={n} highlight={hi} />
      ) : (
        <div className="grid grid-cols-[340px_minmax(0,1fr)] gap-4">
          <Panel title="Observation themes" action={<Badge mono>Simulated</Badge>}>
            <ObservationChart reveal={seg(t, 200, 1400)} />
          </Panel>
          <GapTable reveal={n} highlight={hi} />
        </div>
      )}
    </Frame>
  );
}

/* ── Scene list ──────────────────────────────────────────────────────── */

export function buildScenes(signed: ChainEntry | null, chain: ChainDemo | null): WalkthroughScene[] {
  return [
    { id: "queue", title: "Review by exception", caption: "Instead of reading every line, reviewers see a short, ranked queue.", duration: 6000, render: scene1 },
    { id: "timeline", title: "See all systems at once", caption: "One timeline across every instrument and system. HPLC-07's clock runs 3 minutes behind, so its events are aligned and marked with a confidence level.", duration: 9000, render: scene2 },
    { id: "explain", title: "Explained, not a black box", caption: "Each flag says which rules fired and shows similar past cases.", duration: 6000, render: scene3 },
    { id: "sign", title: "Sign the decision", caption: "A reviewer confirms with a reason and an e-signature. The decision becomes a new record in the audit log.", duration: 8000, render: (c) => scene4(c, signed) },
    { id: "agent", title: "The investigation agent", caption: "Evidence, hypotheses and citations, drafted for QA to approve. The agent can read and draft, but never edit records.", duration: 9000, render: scene5 },
    { id: "cite", title: "Every citation is checked", caption: "Each citation points to a real passage, checked automatically. Nothing takes effect until the QA head signs.", duration: 8000, render: scene6 },
    { id: "chain", title: "Tamper-evident audit trail", caption: "Every action is chained by hash, and a change anywhere breaks the chain at that record.", duration: 8000, render: (c) => scene7(c, chain) },
    { id: "ready", title: "Be ready for inspection", caption: "Gaps between regulator themes and your SOPs, found in advance.", duration: 5000, render: scene8 },
  ];
}
