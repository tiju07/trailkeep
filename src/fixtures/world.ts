import type { LabSystem, LabUser, Rule } from "./types";

/** The fixture world is frozen at this moment so every render is deterministic. */
export const NOW = "2026-10-22T08:30:00Z";
export const LAB = "Northgate Labs Unit 3";
export const DAILY_REVIEW_BUDGET = 12;

export const systems: LabSystem[] = [
  {
    id: "cds-n",
    name: "CDS North",
    kind: "Chromatography data system",
    format: "Format A, semicolon CSV",
    formatNote: "One row per audit entry. Local clock, UTC offset in the header. Reasons in a free-text column.",
    sampleLine: "2026-10-21T22:15:22Z;rdesai;REINTEGRATE;SEQ-8812/INJ02;area 1204.6->1211.9;baseline noise",
    clock: { status: "synced", note: "NTP synced. Last check 22 Oct 06:00 UTC." },
    ingestion: { lastLoad: "2026-10-22T08:05:00Z", records: 18422, rejects: 0, status: "ok", note: "All rows mapped." },
  },
  {
    id: "cds-s",
    name: "CDS South",
    kind: "Chromatography data system",
    format: "Format B, JSON lines",
    formatNote: "One JSON object per line with nested user and object fields. Times in UTC.",
    sampleLine: '{"ts":"2026-10-20T11:04:51Z","acct":"lab3-shared","op":"approve","obj":"RUN-5519"}',
    clock: { status: "synced", note: "NTP synced. Last check 22 Oct 06:00 UTC." },
    ingestion: { lastLoad: "2026-10-22T08:05:00Z", records: 11290, rejects: 3, status: "warning", note: "3 rows rejected: missing account field. Held for review." },
  },
  {
    id: "lims",
    name: "LIMS",
    kind: "LIMS",
    format: "Format C, XML export",
    formatNote: "Nightly XML export of result entries and approvals. Times in UTC.",
    sampleLine: '<entry t="2026-10-21T22:55:10Z" u="rdesai" op="RESULT_ENTER" batch="24-0917" v="98.3"/>',
    clock: { status: "synced", note: "Domain time. Last check 22 Oct 06:00 UTC." },
    ingestion: { lastLoad: "2026-10-22T02:00:00Z", records: 6034, rejects: 0, status: "ok", note: "Nightly load complete." },
  },
  {
    id: "inst-07",
    name: "HPLC-07 log",
    kind: "Instrument log",
    format: "Format D, fixed-width text",
    formatNote: "Firmware log from the HPLC controller. No user field. Clock set by hand, no NTP.",
    sampleLine: "21:49:16 2026-10-21 INJECT  VIAL=12 VOL=10.0uL SEQ=8812",
    clock: { status: "drifting", note: "Runs about 3 minutes behind. Aligned from paired injection events." },
    ingestion: { lastLoad: "2026-10-22T07:45:00Z", records: 4108, rejects: 0, status: "ok", note: "Aligned with a clock offset of +180 s." },
  },
];

export const users: LabUser[] = [
  { id: "u-01", name: "Priya Nair", role: "Analyst", shift: "A", email: "priya.nair@northgate.example.com" },
  { id: "u-02", name: "Daniel Okafor", role: "Analyst", shift: "A", email: "daniel.okafor@northgate.example.com" },
  { id: "u-03", name: "Rahul Desai", role: "Analyst", shift: "B", email: "rahul.desai@northgate.example.com" },
  { id: "u-04", name: "Mei Lin Tan", role: "Analyst", shift: "B", email: "meilin.tan@northgate.example.com" },
  { id: "u-05", name: "Tomás Rivera", role: "Analyst", shift: "C", email: "tomas.rivera@northgate.example.com" },
  { id: "u-06", name: "Hannah Becker", role: "Analyst", shift: "C", email: "hannah.becker@northgate.example.com" },
  { id: "u-07", name: "Arjun Menon", role: "Senior analyst", shift: "A", email: "arjun.menon@northgate.example.com" },
  { id: "u-08", name: "Grace Liu", role: "Senior analyst", shift: "B", email: "grace.liu@northgate.example.com" },
  { id: "u-09", name: "Sofia Marchetti", role: "Reviewer", shift: "A", email: "sofia.marchetti@northgate.example.com" },
  { id: "u-10", name: "Kwame Mensah", role: "Reviewer", shift: "A", email: "kwame.mensah@northgate.example.com" },
  { id: "u-11", name: "Elena Petrova", role: "QA head", shift: "A", email: "elena.petrova@northgate.example.com" },
  { id: "u-12", name: "Samuel Adeyemi", role: "System admin", shift: "A", email: "samuel.adeyemi@northgate.example.com" },
];

/** Shift windows in lab time (UTC in this demo). Shift C crosses midnight. */
export const shiftHours: Record<"A" | "B" | "C", [number, number]> = { A: [6, 14], B: [14, 22], C: [22, 6] };

/** The signed-in reviewer in the demo workspace. */
export const REVIEWER_ID = "u-09";
export const QA_HEAD_ID = "u-11";

export const rules: Rule[] = [
  { id: "R-REINT", name: "Repeated re-integration", pattern: "reintegration", weight: 0.55, description: "Three or more re-integrations of one injection, and the last one moves the result across a specification limit." },
  { id: "R-DEL", name: "Deleted or aborted injection", pattern: "deleted-injection", weight: 0.5, description: "An injection was deleted or aborted after it ran, or the stated reason does not match the instrument record." },
  { id: "R-TRIAL", name: "Trial injection before official run", pattern: "trial-injection", weight: 0.6, description: "A sample vial was injected in a non-reportable sequence before the official sequence for the same batch." },
  { id: "R-REPROC", name: "Unexplained reprocessing", pattern: "unexplained-reprocessing", weight: 0.4, description: "A result was reprocessed with a new method version and no reason was recorded." },
  { id: "R-SHARED", name: "Shared login", pattern: "shared-login", weight: 0.5, description: "A generic account performed actions that must be attributable to one person." },
  { id: "R-AFTER", name: "After-hours edit", pattern: "after-hours", weight: 0.2, description: "A data change happened outside the user's scheduled shift." },
  { id: "R-GAP", name: "Timestamp gap", pattern: "timestamp-gap", weight: 0.35, description: "A system log is silent for longer than expected while other systems show activity." },
  { id: "R-CLOCK", name: "Unsynchronised clock", pattern: "clock-drift", weight: 0.1, description: "A system clock differs from the reference clock. Events are aligned and marked with a confidence level." },
  { id: "R-MISMATCH", name: "Result does not match source", pattern: "result-mismatch", weight: 0.55, description: "The value in LIMS differs from the value reported by the chromatography system." },
];
