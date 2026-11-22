"use client";

import { useState } from "react";
import { Loader2, ShieldAlert, ShieldCheck } from "lucide-react";
import { Button, Callout, PageHeader, Table, TBody, TD, TH, THead, TR, cn } from "@/design-system";
import { SimulatedNote } from "@/components/app/ui";
import { fmtDateTime } from "@/lib/derive";
import { tamper, verifyChain, type VerifyResult } from "@/lib/hashchain";
import { useDemo } from "@/lib/store";
import { wait } from "@/lib/simulate";
import { ChainStrip, TAMPER_SEQ, TAMPER_TEXT, short, type BlockState } from "./parts/audit";

export function AuditLog() {
  const demo = useDemo();
  const [tampered, setTampered] = useState(false);
  const [states, setStates] = useState<BlockState[]>([]);
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [running, setRunning] = useState(false);
  const entries = tampered ? tamper(demo.log, TAMPER_SEQ, TAMPER_TEXT) : demo.log;

  const verify = async () => {
    setRunning(true);
    setResult(null);
    const s: BlockState[] = entries.map(() => "unchecked");
    setStates([...s]);
    let broken = false;
    const r = await verifyChain(entries, async (i, st) => {
      s[i] = broken ? "after-break" : st;
      if (st !== "ok") broken = true;
      setStates([...s]);
      await wait(70);
    });
    setResult(r);
    setRunning(false);
  };

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Audit log"
        description="Append-only. Each record stores the SHA-256 hash of its contents and of the record before it."
      />
      <section aria-labelledby="chain-title" className="grid gap-3 rounded-lg border border-line bg-surface p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="chain-title" className="text-[14px] font-medium text-fg">
            Chain of {entries.length} records
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex min-h-9 cursor-pointer items-center gap-2 text-[13px] text-fg-2">
              <input
                type="checkbox"
                role="switch"
                checked={tampered}
                disabled={running}
                onChange={(e) => {
                  setTampered(e.target.checked);
                  setStates([]);
                  setResult(null);
                }}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className="relative h-5 w-9 rounded-full bg-surface-3 transition-colors peer-checked:bg-danger peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent after:absolute after:left-0.5 after:top-0.5 after:size-4 after:rounded-full after:bg-white after:shadow-xs after:transition-transform peer-checked:after:translate-x-4"
              />
              Simulate a silent edit to record {TAMPER_SEQ}
            </label>
            <Button
              onClick={verify}
              disabled={running}
              leading={running ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <ShieldCheck className="size-4" aria-hidden />}
            >
              {running ? "Verifying" : "Verify chain"}
            </Button>
          </div>
        </div>
        <ChainStrip entries={entries} states={states} tamperedSeq={tampered ? TAMPER_SEQ : null} />
        <div aria-live="polite">
          {result ? (
            result.ok ? (
              <Callout tone="success" title="Chain intact">
                {result.checked} records checked. Every hash was recomputed with SHA-256 in your browser and every link matches.
              </Callout>
            ) : (
              <Callout tone="danger" title={`Chain broken at record ${result.firstBad?.seq}`}>
                {result.firstBad?.status === "hash-mismatch"
                  ? `The contents of record ${result.firstBad.seq} no longer match its stored hash, so it was changed after it was written. Records after it cannot be trusted until the break is investigated.`
                  : `Record ${result.firstBad?.seq} does not point to the hash of the record before it, so a record was removed or replaced.`}
              </Callout>
            )
          ) : (
            <p className="text-[12.5px] text-fg-muted">
              Verify chain recomputes every hash with Web Crypto. Turn on the silent edit to see how a change is caught.
            </p>
          )}
        </div>
        {tampered ? <SimulatedNote>The edit exists only in this page. The stored log is unchanged.</SimulatedNote> : null}
      </section>
      <Table aria-label="Audit log records">
        <THead>
          <tr>
            <TH className="w-12 text-right">#</TH>
            <TH className="w-32">Time (UTC)</TH>
            <TH>Action</TH>
            <TH className="hidden @4xl:table-cell">Hash</TH>
            <TH className="hidden @5xl:table-cell">Previous</TH>
          </tr>
        </THead>
        <TBody>
          {[...entries].reverse().map((e) => {
            const i = entries.indexOf(e);
            const st = states[i];
            const bad = st === "hash-mismatch" || st === "broken-link";
            const edited = tampered && e.seq === TAMPER_SEQ;
            return (
              <TR key={e.seq} className={cn(bad && "bg-danger-soft", st === "after-break" && "bg-danger-soft/40")}>
                <TD className="text-right tabular text-[13px]">{e.seq}</TD>
                <TD className="whitespace-nowrap text-[12.5px] tabular">{fmtDateTime(e.at, true)}</TD>
                <TD className="text-[13px]">
                  <span className="flex flex-wrap items-center gap-x-2">
                    <span className="font-mono text-[12px] text-fg">{e.action}</span>
                    <span className="text-fg-2">{e.target}</span>
                    <span className="text-fg-muted">by {e.actor}</span>
                    {bad ? (
                      <span className="font-medium text-danger">{st === "hash-mismatch" ? "Hash mismatch" : "Broken link"}</span>
                    ) : null}
                  </span>
                  <span className={cn("block text-[12.5px]", edited ? "font-medium text-danger" : "text-fg-muted")}>
                    {e.detail}
                    {edited ? " (edited)" : ""}
                  </span>
                </TD>
                <TD className="hidden font-mono text-[11.5px] @4xl:table-cell">{short(e.hash)}</TD>
                <TD className="hidden font-mono text-[11.5px] text-fg-muted @5xl:table-cell">{short(e.prevHash)}</TD>
              </TR>
            );
          })}
        </TBody>
      </Table>
      <p className="flex items-center gap-2 text-[12px] text-fg-muted">
        <ShieldAlert className="size-3.5" aria-hidden /> Records you sign in this demo are appended and hashed for real. A reload resets the
        log to the stored fixture.
      </p>
    </div>
  );
}
