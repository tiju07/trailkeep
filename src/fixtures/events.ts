import type { AuditEvent, EventAction, SystemId } from "./types";

/* Common-event-model records for the flags that carry a full evidence timeline.
 * Raw lines imitate each fictional export format. All synthetic. */

type Row = [id: string, system: SystemId, recordedAt: string, user: string | null, account: string, action: EventAction, object: string, detail: string, reason?: string, highlight?: boolean];

const verb: Record<EventAction, string> = {
  login: "LOGIN",
  logout: "LOGOUT",
  "sequence.create": "SEQ_CREATE",
  "injection.start": "INJECT",
  "injection.complete": "RUN_COMPLETE",
  "injection.abort": "ABORT",
  "injection.delete": "DELETE_INJ",
  "result.integrate": "INTEGRATE",
  "result.reintegrate": "REINTEGRATE",
  "result.reprocess": "REPROCESS",
  "result.enter": "RESULT_ENTER",
  "result.submit": "RESULT_SUBMIT",
  "result.approve": "APPROVE",
  "clock.adjust": "CLOCK_SET",
  "log.gap": "NO_ENTRIES",
};

/** Renders the original export line for a row, in the system's own format. */
function rawLine(r: Row): string {
  const [, system, at, , account, action, object, detail, reason] = r;
  if (system === "cds-n") return `${at};${account};${verb[action]};${object};${detail};${reason ?? ""}`;
  if (system === "cds-s") return JSON.stringify({ ts: at, acct: account, op: verb[action].toLowerCase(), obj: object, note: detail });
  if (system === "lims") return `<entry t="${at}" u="${account}" op="${verb[action]}" obj="${object}" note="${detail}"/>`;
  const time = at.slice(11, 19);
  const date = at.slice(0, 10);
  return `${time} ${date} ${verb[action].padEnd(12)} ${object.replace("SEQ-", "SEQ=").replace("/INJ", " INJ=")} ${detail}`;
}

const rows: Row[] = [
  // FLG-0412: trial injections, re-integration until pass, deleted injection. HPLC-07 clock runs 3 minutes behind.
  ["ev-412-01", "cds-n", "2026-10-21T20:52:10Z", "u-03", "rdesai", "login", "WS-QC3-04", "Session opened"],
  ["ev-412-02", "cds-n", "2026-10-21T20:58:40Z", "u-03", "rdesai", "sequence.create", "SEQ-8811", "Type Equilibration, not reportable"],
  ["ev-412-03", "cds-n", "2026-10-21T21:02:05Z", "u-03", "rdesai", "injection.start", "SEQ-8811/INJ01", "Vial 12, sample NGL-24-0917-A", undefined, true],
  ["ev-412-04", "inst-07", "2026-10-21T20:59:05Z", null, "HPLC-07", "injection.start", "SEQ-8811/INJ01", "VIAL=12 VOL=10.0uL"],
  ["ev-412-05", "cds-n", "2026-10-21T21:09:30Z", "u-03", "rdesai", "injection.start", "SEQ-8811/INJ02", "Vial 12, sample NGL-24-0917-A", undefined, true],
  ["ev-412-06", "inst-07", "2026-10-21T21:06:31Z", null, "HPLC-07", "injection.start", "SEQ-8811/INJ02", "VIAL=12 VOL=10.0uL"],
  ["ev-412-07", "cds-n", "2026-10-21T21:17:00Z", "u-03", "rdesai", "result.integrate", "SEQ-8811/INJ02", "Assay 97.4%, not reported", undefined, true],
  ["ev-412-08", "cds-n", "2026-10-21T21:40:12Z", "u-03", "rdesai", "sequence.create", "SEQ-8812", "Type Assay, reportable, batch 24-0917"],
  ["ev-412-09", "cds-n", "2026-10-21T21:44:02Z", "u-03", "rdesai", "injection.start", "SEQ-8812/INJ01", "Vial 1, reference standard"],
  ["ev-412-10", "inst-07", "2026-10-21T21:41:02Z", null, "HPLC-07", "injection.start", "SEQ-8812/INJ01", "VIAL=1 VOL=10.0uL"],
  ["ev-412-11", "cds-n", "2026-10-21T21:52:15Z", "u-03", "rdesai", "injection.start", "SEQ-8812/INJ02", "Vial 12, sample NGL-24-0917-A"],
  ["ev-412-12", "inst-07", "2026-10-21T21:49:16Z", null, "HPLC-07", "injection.start", "SEQ-8812/INJ02", "VIAL=12 VOL=10.0uL"],
  ["ev-412-13", "cds-n", "2026-10-21T22:00:40Z", "u-03", "rdesai", "injection.start", "SEQ-8812/INJ03", "Vial 13, sample NGL-24-0917-B"],
  ["ev-412-14", "inst-07", "2026-10-21T21:57:40Z", null, "HPLC-07", "injection.start", "SEQ-8812/INJ03", "VIAL=13 VOL=10.0uL"],
  ["ev-412-15", "inst-07", "2026-10-21T22:05:12Z", null, "HPLC-07", "injection.complete", "SEQ-8812/INJ03", "STATUS=OK PRESSURE=NORMAL"],
  ["ev-412-16", "cds-n", "2026-10-21T22:06:10Z", "u-03", "rdesai", "result.integrate", "SEQ-8812/INJ02", "Assay 97.6%, spec 98.0 to 102.0"],
  ["ev-412-17", "cds-n", "2026-10-21T22:15:22Z", "u-03", "rdesai", "result.reintegrate", "SEQ-8812/INJ02", "Baseline moved, assay 97.8%", "baseline noise", true],
  ["ev-412-18", "cds-n", "2026-10-21T22:21:47Z", "u-03", "rdesai", "result.reintegrate", "SEQ-8812/INJ02", "Baseline moved, assay 97.9%", "baseline noise", true],
  ["ev-412-19", "cds-n", "2026-10-21T22:30:05Z", "u-03", "rdesai", "result.reintegrate", "SEQ-8812/INJ02", "Peak split manually, assay 98.1%", undefined, true],
  ["ev-412-20", "cds-n", "2026-10-21T22:41:30Z", "u-03", "rdesai", "result.reintegrate", "SEQ-8812/INJ02", "Shoulder excluded, assay 98.3%", "peak shoulder", true],
  ["ev-412-21", "cds-n", "2026-10-21T22:48:55Z", "u-03", "rdesai", "injection.delete", "SEQ-8812/INJ03", "Injection removed from result set", "vial error", true],
  ["ev-412-22", "lims", "2026-10-21T22:55:10Z", "u-03", "rdesai", "result.enter", "Batch 24-0917", "Assay 98.3%"],
  ["ev-412-23", "lims", "2026-10-21T22:58:30Z", "u-03", "rdesai", "result.submit", "Batch 24-0917", "Submitted for second-person review"],
  ["ev-412-24", "cds-n", "2026-10-21T23:02:00Z", "u-03", "rdesai", "logout", "WS-QC3-04", "Session closed"],

  // FLG-0407: shared account used for a second-person approval.
  ["ev-407-01", "cds-s", "2026-10-20T11:02:10Z", null, "lab3-shared", "login", "WS-QC3-02", "Session opened"],
  ["ev-407-02", "cds-s", "2026-10-20T11:03:40Z", null, "lab3-shared", "login", "WS-QC3-05", "Second session opened on another workstation", undefined, true],
  ["ev-407-03", "cds-s", "2026-10-20T11:04:51Z", null, "lab3-shared", "result.approve", "RUN-5519", "Second-person review approved", undefined, true],
  ["ev-407-04", "cds-s", "2026-10-20T11:06:02Z", null, "lab3-shared", "result.reprocess", "RUN-5520", "Reprocessed with method v4.2", undefined, true],
  ["ev-407-05", "lims", "2026-10-20T11:20:44Z", "u-04", "mtan", "result.enter", "Batch 24-0911", "Dissolution 86% Q at 30 min"],
  ["ev-407-06", "cds-s", "2026-10-20T11:31:00Z", null, "lab3-shared", "logout", "WS-QC3-02", "Session closed"],

  // FLG-0398: instrument log silent for 47 minutes, then its clock was set by hand.
  ["ev-398-01", "cds-n", "2026-10-19T03:10:00Z", "u-05", "trivera", "injection.start", "SEQ-8790/INJ04", "Vial 7, stability sample"],
  ["ev-398-02", "inst-07", "2026-10-19T03:07:00Z", null, "HPLC-07", "injection.start", "SEQ-8790/INJ04", "VIAL=7 VOL=10.0uL"],
  ["ev-398-03", "inst-07", "2026-10-19T03:08:12Z", null, "HPLC-07", "log.gap", "HPLC-07", "No entries for 47 min 28 s", undefined, true],
  ["ev-398-04", "cds-n", "2026-10-19T03:22:30Z", "u-05", "trivera", "injection.start", "SEQ-8790/INJ05", "Vial 8, no matching instrument entry", undefined, true],
  ["ev-398-05", "cds-n", "2026-10-19T03:35:10Z", "u-05", "trivera", "injection.start", "SEQ-8790/INJ06", "Vial 9, no matching instrument entry", undefined, true],
  ["ev-398-06", "inst-07", "2026-10-19T03:55:40Z", null, "HPLC-07", "clock.adjust", "HPLC-07", "Clock set by hand", undefined, true],
  ["ev-398-07", "cds-n", "2026-10-19T04:01:00Z", "u-05", "trivera", "result.integrate", "SEQ-8790/INJ05", "Impurity B 0.12%"],

  // FLG-0405: LIMS value differs from the chromatography result.
  ["ev-405-01", "cds-s", "2026-10-21T10:12:00Z", "u-01", "pnair", "result.integrate", "RUN-5530/INJ02", "Assay 98.6%"],
  ["ev-405-02", "cds-s", "2026-10-21T10:20:15Z", "u-01", "pnair", "result.submit", "RUN-5530", "Reported assay 98.6%"],
  ["ev-405-03", "lims", "2026-10-21T10:41:09Z", "u-02", "dokafor", "result.enter", "Batch 24-0915", "Assay 99.1%", undefined, true],
  ["ev-405-04", "lims", "2026-10-21T10:41:40Z", "u-02", "dokafor", "result.submit", "Batch 24-0915", "Submitted for review"],
  ["ev-405-05", "lims", "2026-10-21T13:02:00Z", "u-10", "kmensah", "result.approve", "Batch 24-0915", "Approved", undefined, true],
];

export const events: AuditEvent[] = rows.map((r) => ({
  id: r[0],
  system: r[1],
  recordedAt: r[2],
  user: r[3],
  account: r[4],
  action: r[5],
  object: r[6],
  detail: r[7],
  ...(r[8] !== undefined ? { reason: r[8] } : {}),
  ...(r[9] ? { highlight: true } : {}),
  raw: rawLine(r),
}));

export const eventsById = new Map(events.map((e) => [e.id, e]));
