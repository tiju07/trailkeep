"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge, PageHeader, StatusPill, Table, TBody, TD, TH, THead, TR, cn } from "@/design-system";
import { Panel, RiskLegend, SystemTag } from "@/components/app/ui";
import { cases } from "@/fixtures/cases";
import { falseAlarms, workload } from "@/fixtures/dashboard";
import { flags } from "@/fixtures/flags";
import type { CaseStatus, Flag } from "@/fixtures/types";
import { DAILY_REVIEW_BUDGET, LAB, systems } from "@/fixtures/world";
import { fmtDateTime, isOpenStatus, patternLabel, risk } from "@/lib/derive";
import { useDemo } from "@/lib/store";
import { DashboardStats, dashboardCounts } from "./parts/dashboard";

function RiskBands({ open }: { open: Flag[] }) {
  const bands = (["High", "Medium", "Low"] as const).map((b) => ({ band: b, n: open.filter((f) => risk(f).band === b).length }));
  const max = Math.max(1, ...bands.map((b) => b.n));
  const byPattern = Object.entries(
    open.reduce<Record<string, number>>((acc, f) => ((acc[f.pattern] = (acc[f.pattern] ?? 0) + 1), acc), {}),
  ).sort((a, b) => b[1] - a[1]);
  return (
    <div className="grid gap-4">
      <ul className="grid gap-2.5">
        {bands.map((b) => (
          <li key={b.band} className="grid grid-cols-[64px_1fr_28px] items-center gap-3 text-[13px]">
            <span className="text-fg-2">{b.band}</span>
            <span className="h-2 overflow-hidden rounded-full bg-surface-3">
              <span
                className={cn(
                  "block h-full rounded-full",
                  b.band === "High" ? "bg-danger" : b.band === "Medium" ? "bg-warning" : "bg-fg-faint",
                )}
                style={{ width: `${(b.n / max) * 100}%` }}
              />
            </span>
            <span className="text-right tabular text-fg">{b.n}</span>
          </li>
        ))}
      </ul>
      <div className="grid gap-1.5 border-t border-line pt-3">
        <span className="label">By pattern</span>
        <ul className="grid gap-1 text-[13px]">
          {byPattern.slice(0, 5).map(([p, n]) => (
            <li key={p} className="flex justify-between gap-3">
              <span className="truncate text-fg-2">{patternLabel[p as Flag["pattern"]]}</span>
              <span className="tabular text-fg">{n}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function WorkloadChart() {
  const max = 16;
  const h = 132;
  const budgetY = h - (DAILY_REVIEW_BUDGET / max) * h;
  const over = workload.filter((d) => d.queued > DAILY_REVIEW_BUDGET).length;
  return (
    <figure className="grid gap-3">
      <div
        className="relative"
        style={{ height: h }}
        role="img"
        aria-label={`Review items per day for 14 days against a budget of ${DAILY_REVIEW_BUDGET}. ${over} days were over budget.`}
      >
        <div className="absolute inset-x-0 border-t border-dashed border-fg-muted" style={{ top: budgetY }} aria-hidden>
          <span className="absolute -top-2.5 right-0 bg-surface pl-1 text-[11px] text-fg-muted">Budget {DAILY_REVIEW_BUDGET}</span>
        </div>
        <div className="absolute inset-0 flex items-end gap-1" aria-hidden>
          {workload.map((d) => (
            <div key={d.date} className="flex h-full flex-1 flex-col justify-end">
              <span className="block rounded-t-[2px] bg-warning/70" style={{ height: `${((d.queued - d.reviewed) / max) * 100}%` }} />
              <span className="block bg-accent" style={{ height: `${(d.reviewed / max) * 100}%` }} />
            </div>
          ))}
        </div>
      </div>
      <div className="flex justify-between text-[11px] text-fg-muted tabular" aria-hidden>
        <span>9 Oct</span>
        <span>15 Oct</span>
        <span>22 Oct</span>
      </div>
      <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-fg-muted">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="size-2 rounded-[2px] bg-accent" /> Reviewed
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="size-2 rounded-[2px] bg-warning/70" /> Carried over
        </span>
        <span>{over} of 14 days over budget</span>
      </figcaption>
    </figure>
  );
}

function FalseAlarmChart() {
  const w = 300;
  const h = 96;
  const pts = falseAlarms.map((d, i) => [(i / (falseAlarms.length - 1)) * w, h - (d.rate / 0.5) * h] as const);
  const first = falseAlarms[0];
  const last = falseAlarms[falseAlarms.length - 1];
  return (
    <figure className="grid gap-2">
      <svg
        viewBox={`-4 -6 ${w + 8} ${h + 12}`}
        className="h-24 w-full"
        role="img"
        aria-label={`False alarm rate fell from ${Math.round((first?.rate ?? 0) * 100)}% to ${Math.round((last?.rate ?? 0) * 100)}% over 8 weeks.`}
        preserveAspectRatio="none"
      >
        <line x1="0" x2={w} y1={h} y2={h} stroke="var(--line)" vectorEffect="non-scaling-stroke" />
        <polyline
          points={pts.map((p) => p.join(",")).join(" ")}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
          strokeLinejoin="round"
        />
        {pts.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="2.5" fill="var(--accent)" />
        ))}
      </svg>
      <figcaption className="flex justify-between text-[12px] text-fg-muted">
        <span>
          {first?.week}: <span className="tabular text-fg">{Math.round((first?.rate ?? 0) * 100)}%</span>
        </span>
        <span>
          {last?.week}: <span className="tabular text-fg">{Math.round((last?.rate ?? 0) * 100)}%</span>
        </span>
      </figcaption>
    </figure>
  );
}

const caseTone: Record<CaseStatus, "warning" | "info" | "accent" | "success" | "neutral"> = {
  Open: "warning",
  Investigating: "info",
  "Awaiting QA approval": "accent",
  "CAPA in progress": "warning",
  Closed: "neutral",
};

export function IngestionTable() {
  return (
    <Table>
      <THead>
        <tr>
          <TH>System</TH>
          <TH className="hidden @3xl:table-cell">Export format</TH>
          <TH className="hidden @xl:table-cell">Last load</TH>
          <TH className="hidden text-right @xl:table-cell">Records</TH>
          <TH className="text-right">Rejects</TH>
          <TH>Clock</TH>
        </tr>
      </THead>
      <TBody>
        {systems.map((s) => (
          <TR key={s.id}>
            <TD>
              <SystemTag id={s.id} />
            </TD>
            <TD className="hidden text-[13px] @3xl:table-cell">{s.format}</TD>
            <TD className="hidden whitespace-nowrap text-[13px] tabular @xl:table-cell">{fmtDateTime(s.ingestion.lastLoad)}</TD>
            <TD className="hidden text-right text-[13px] tabular @xl:table-cell">{s.ingestion.records.toLocaleString("en-GB")}</TD>
            <TD className="text-right text-[13px] tabular">
              <span title={s.ingestion.note} className={s.ingestion.rejects ? "font-medium text-warning" : undefined}>
                {s.ingestion.rejects}
              </span>
            </TD>
            <TD>
              <StatusPill
                status={s.clock.status === "synced" ? "Synced" : "Drift 3 min"}
                tone={s.clock.status === "synced" ? "success" : "warning"}
              />
            </TD>
          </TR>
        ))}
      </TBody>
    </Table>
  );
}

export function Dashboard() {
  const demo = useDemo();
  const statusOf = (f: Flag) => demo.flagStatus[f.id] ?? f.status;
  const counts = dashboardCounts(statusOf, Object.keys(demo.flagSignature).length);
  const open = flags.filter((f) => isOpenStatus(statusOf(f)));
  const caseCounts = (["Investigating", "Awaiting QA approval", "CAPA in progress", "Closed"] as const).map((s) => ({
    s,
    n: cases.filter((c) => c.status === s).length,
  }));
  const rejects = systems.filter((s) => s.ingestion.rejects > 0);

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Dashboard"
        description={`${LAB}. Review by exception across 4 systems.`}
        actions={
          <Link
            href="/app/exceptions/"
            className="inline-flex h-9 items-center gap-2 rounded-md bg-accent px-3.5 text-[13px] font-medium text-accent-fg hover:bg-accent-hover"
          >
            Open queue <ArrowRight className="size-4" aria-hidden />
          </Link>
        }
      />
      <DashboardStats c={counts} />
      <div className="grid gap-4 @3xl:grid-cols-3">
        <Panel title="Open flags by risk" action={<RiskLegend />}>
          <RiskBands open={open} />
        </Panel>
        <Panel title="Review workload per day" action={<Badge mono>Simulated</Badge>} className="@3xl:col-span-2">
          <WorkloadChart />
        </Panel>
      </div>
      <div className="grid gap-4 @3xl:grid-cols-3">
        <Panel title="False-alarm rate" action={<Badge mono>Simulated</Badge>}>
          <FalseAlarmChart />
          <p className="mt-2 text-[12px] text-fg-muted">Share of reviewed flags dismissed, per week.</p>
        </Panel>
        <Panel title="Cases by status">
          <ul className="grid gap-2 text-[13px]">
            {caseCounts.map(({ s, n }) => (
              <li key={s} className="flex items-center justify-between gap-3">
                <StatusPill status={s} tone={caseTone[s]} />
                <span className="tabular text-fg">{n}</span>
              </li>
            ))}
          </ul>
          <Link href="/app/cases/" className="mt-3 inline-flex items-center gap-1 text-[13px] text-fg-2 hover:text-fg">
            All cases <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </Panel>
        <Panel title="Ingestion notes">
          <ul className="grid gap-2.5 text-[13px]">
            {rejects.map((s) => (
              <li key={s.id} className="grid gap-0.5">
                <SystemTag id={s.id} />
                <span className="text-fg-muted">{s.ingestion.note}</span>
              </li>
            ))}
            {systems
              .filter((s) => s.clock.status !== "synced")
              .map((s) => (
                <li key={`${s.id}-clock`} className="grid gap-0.5">
                  <SystemTag id={s.id} />
                  <span className="text-fg-muted">{s.clock.note}</span>
                </li>
              ))}
          </ul>
        </Panel>
      </div>
      <section aria-labelledby="ingest-title" className="grid gap-2">
        <h2 id="ingest-title" className="text-[14px] font-medium text-fg">
          Ingestion health
        </h2>
        <IngestionTable />
      </section>
    </div>
  );
}
