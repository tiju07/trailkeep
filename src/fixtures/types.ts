/* Types for the fictional "Northgate Labs Unit 3" fixture world. Every record here is synthetic. */

export type SystemId = "cds-n" | "cds-s" | "lims" | "inst-07";

export type LabSystem = {
  id: SystemId;
  name: string;
  kind: "Chromatography data system" | "LIMS" | "Instrument log";
  /** Fictional export format, documented on the dashboard. */
  format: string;
  formatNote: string;
  /** One raw line in the system's own export format. */
  sampleLine: string;
  clock: { status: "synced" | "drifting" | "unsynced"; note: string };
  ingestion: { lastLoad: string; records: number; rejects: number; status: "ok" | "warning" | "error"; note: string };
};

export type Role = "Analyst" | "Senior analyst" | "Reviewer" | "QA head" | "System admin";
export type Shift = "A" | "B" | "C";

export type LabUser = {
  id: string;
  name: string;
  role: Role;
  shift: Shift;
  email: string;
};

export type EventAction =
  | "login"
  | "logout"
  | "sequence.create"
  | "injection.start"
  | "injection.complete"
  | "injection.abort"
  | "injection.delete"
  | "result.integrate"
  | "result.reintegrate"
  | "result.reprocess"
  | "result.enter"
  | "result.submit"
  | "result.approve"
  | "clock.adjust"
  | "log.gap";

/** The common event model: every source system is mapped into this shape at ingestion. */
export type AuditEvent = {
  id: string;
  system: SystemId;
  /** Timestamp exactly as the source system wrote it (its own clock), ISO 8601 UTC. */
  recordedAt: string;
  /** Person resolved from the account, or null when the account is shared and cannot be resolved. */
  user: string | null;
  account: string;
  action: EventAction;
  object: string;
  detail: string;
  reason?: string;
  /** The original line from the export, kept for evidence. */
  raw: string;
  /** Event the rules consider suspicious; highlighted in raw rows. */
  highlight?: boolean;
};

export type PatternId =
  | "reintegration"
  | "deleted-injection"
  | "trial-injection"
  | "unexplained-reprocessing"
  | "shared-login"
  | "after-hours"
  | "timestamp-gap"
  | "clock-drift"
  | "result-mismatch";

export type RuleId = "R-REINT" | "R-DEL" | "R-TRIAL" | "R-REPROC" | "R-SHARED" | "R-AFTER" | "R-GAP" | "R-CLOCK" | "R-MISMATCH";

export type Rule = {
  id: RuleId;
  name: string;
  pattern: PatternId;
  /** Contribution to the rule part of the risk score, 0 to 1. */
  weight: number;
  description: string;
};

export type FlagStatus = "open" | "in-review" | "confirmed" | "dismissed" | "escalated";

export type Flag = {
  id: string;
  title: string;
  pattern: PatternId;
  systems: SystemId[];
  user: string | null;
  account: string;
  sample: string;
  detectedAt: string;
  status: FlagStatus;
  rulesFired: RuleId[];
  /** Anomaly model score, 0 to 1. Simulated. */
  modelScore: number;
  summary: string;
  /** Plain-words explanation, present on flags with a full evidence timeline. */
  explanation?: string;
  /** Per-rule evidence sentences, keyed by rule. */
  ruleEvidence?: Partial<Record<RuleId, string>>;
  eventIds?: string[];
  similarCaseIds: string[];
  regulationIds: string[];
  caseId?: string;
};

export type CaseStatus = "Open" | "Investigating" | "Awaiting QA approval" | "CAPA in progress" | "Closed";

export type AgentStep = { id: string; name: string; tool: string; output: string; durationMs: number };

export type EvidenceItem = { id: string; eventId: string; summary: string; system: SystemId };

export type Hypothesis = {
  id: string;
  title: string;
  likelihood: "More likely" | "Less likely";
  supporting: { text: string; evidenceIds: string[] }[];
  contradicting: { text: string; evidenceIds: string[] }[];
  citationIds: string[];
};

export type CapaAction = { id: string; type: "Corrective" | "Preventive"; action: string; owner: string; due: string; status: "Proposed" | "Approved" | "In progress" | "Done" };

export type ReportSection = { heading: string; body: string; citationIds: string[] };

export type CaseRecord = {
  id: string;
  title: string;
  status: CaseStatus;
  owner: string;
  opened: string;
  closed?: string;
  flagIds: string[];
  summary: string;
  outcome?: string;
  agent?: {
    steps: AgentStep[];
    evidence: EvidenceItem[];
    hypotheses: Hypothesis[];
    report: ReportSection[];
    capa: CapaAction[];
  };
};

export type RegSource =
  | "21 CFR Part 11"
  | "21 CFR Part 211"
  | "FDA guidance: Data Integrity and Compliance With Drug CGMP (Dec 2018)"
  | "EU GMP Annex 11 (2011)"
  | "PIC/S PI 041-1 (2021)";

export type TopicId =
  | "audit-trail"
  | "audit-trail-review"
  | "e-signature"
  | "access-control"
  | "shared-login"
  | "reprocessing"
  | "testing-into-compliance"
  | "complete-data"
  | "clock-sync"
  | "investigation"
  | "data-transfer";

export type Excerpt = {
  id: string;
  source: RegSource;
  /** Section reference exactly as it appears in the source. */
  ref: string;
  heading: string;
  /** "quote" text is verbatim and short; "paraphrase" text is our own words and is labelled as such on screen. */
  kind: "quote" | "paraphrase";
  text: string;
  /** For paraphrases: an optional short verbatim fragment that appears in the source. */
  fragment?: string;
  url: string;
  verifiedOn: string;
  topics: TopicId[];
  /** Hand-built links to related excerpts, used by the graph view. Not a claim about the source text. */
  references?: string[];
};

export type Topic = { id: TopicId; label: string };

export type Sop = { id: string; title: string; version: string; effective: string; summary: string; topics: TopicId[] };

export type AuditLogEntry = {
  seq: number;
  at: string;
  actor: string;
  action: string;
  target: string;
  detail: string;
  prevHash: string;
  hash: string;
};
