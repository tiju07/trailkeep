import type { Sop, TopicId } from "./types";

/* Synthetic SOP library and inspection-readiness content for Northgate Labs Unit 3. */

export const sops: Sop[] = [
  { id: "SOP-QC-002", title: "Chromatography data system use", version: "7.0", effective: "2026-03-01", summary: "Logging in, creating sequences, sequence types and when each may be used.", topics: ["access-control", "testing-into-compliance"] },
  { id: "SOP-QC-005", title: "User access management", version: "4.2", effective: "2025-11-15", summary: "Requesting, approving and removing accounts. Quarterly access review. Generic accounts for interfaces only.", topics: ["access-control", "shared-login"] },
  { id: "SOP-QC-008", title: "Audit trail review", version: "3.1", effective: "2026-01-20", summary: "Second-person review of audit trails before result approval. Risk-based frequency for system-level trails.", topics: ["audit-trail-review", "audit-trail"] },
  { id: "SOP-QC-011", title: "Electronic signatures", version: "2.4", effective: "2025-09-01", summary: "Signature meanings, manifestation, linking to records and password rules.", topics: ["e-signature"] },
  { id: "SOP-QC-014", title: "Result calculation and rounding", version: "5.0", effective: "2026-02-10", summary: "Rounding rules and reporting precision for each test type.", topics: ["complete-data"] },
  { id: "SOP-QC-017", title: "Out-of-specification investigations", version: "6.3", effective: "2026-04-05", summary: "Phase 1 and phase 2 investigation, retest rules and QA approval.", topics: ["investigation", "testing-into-compliance"] },
  { id: "SOP-QC-021", title: "Manual integration", version: "3.0", effective: "2026-09-15", summary: "When manual integration is allowed, reason codes, and a cap of two changes before second-person review.", topics: ["reprocessing"] },
  { id: "SOP-QC-024", title: "Data transfer from instruments to LIMS", version: "2.1", effective: "2025-06-30", summary: "Automated transfer, manual entry with second-person check, and correction records.", topics: ["data-transfer", "complete-data"] },
  { id: "SOP-IT-003", title: "Time synchronisation", version: "1.2", effective: "2024-12-01", summary: "NTP for servers and workstations. Does not cover standalone instrument controllers.", topics: ["clock-sync"] },
  { id: "SOP-IT-007", title: "Backup and restore of GxP systems", version: "3.3", effective: "2025-10-01", summary: "Backup schedules, restore tests and retention.", topics: ["complete-data"] },
  { id: "SOP-QA-001", title: "Deviation and CAPA management", version: "8.1", effective: "2026-05-20", summary: "Raising deviations, root cause analysis, CAPA approval and effectiveness checks.", topics: ["investigation"] },
  { id: "SOP-QA-009", title: "Data integrity governance", version: "1.0", effective: "2026-07-01", summary: "Roles, training, periodic data integrity audits and escalation routes.", topics: ["audit-trail-review", "complete-data", "access-control"] },
];

export const sopsById = new Map(sops.map((s) => [s.id, s]));

export type GapStatus = "Covered" | "Partial" | "Gap";

export type GapRow = { theme: string; topic: TopicId; excerptIds: string[]; sopIds: string[]; status: GapStatus; finding: string };

export const gapReport: GapRow[] = [
  { theme: "Audit trails reviewed with each result", topic: "audit-trail-review", excerptIds: ["fda-di-review", "pics-9-8-review", "a11-9"], sopIds: ["SOP-QC-008"], status: "Covered", finding: "SOP-QC-008 requires review before approval." },
  { theme: "Unique login for every person", topic: "shared-login", excerptIds: ["pics-9-5-shared", "cfr11-100a"], sopIds: ["SOP-QC-005"], status: "Partial", finding: "Generic accounts are allowed for interfaces, but lab3-shared was used by people. No technical block." },
  { theme: "Clock synchronisation for all systems", topic: "clock-sync", excerptIds: ["pics-9-5-clock"], sopIds: ["SOP-IT-003"], status: "Gap", finding: "SOP-IT-003 does not cover instrument controllers such as HPLC-07." },
  { theme: "Controlled manual integration", topic: "reprocessing", excerptIds: ["pics-9-7-reproc", "a11-9"], sopIds: ["SOP-QC-021"], status: "Covered", finding: "Reason codes and a cap of two changes since version 3.0." },
  { theme: "No trial injections of samples", topic: "testing-into-compliance", excerptIds: ["fda-di-testing", "cfr211-194a"], sopIds: ["SOP-QC-002", "SOP-QC-017"], status: "Gap", finding: "SOP-QC-002 allows equilibration sequences but does not forbid sample vials in them." },
  { theme: "Electronic signature manifestation", topic: "e-signature", excerptIds: ["cfr11-50a", "a11-14"], sopIds: ["SOP-QC-011"], status: "Covered", finding: "Name, date and time, and meaning shown on every signed record." },
  { theme: "Checks on data moved between systems", topic: "data-transfer", excerptIds: ["a11-5", "a11-4-8"], sopIds: ["SOP-QC-024"], status: "Partial", finding: "Manual LIMS entry has a second-person check, but no reconciliation against the CDS value." },
  { theme: "Root cause and CAPA for incidents", topic: "investigation", excerptIds: ["a11-13", "cfr211-192"], sopIds: ["SOP-QA-001", "SOP-QC-017"], status: "Covered", finding: "Root cause analysis required before CAPA approval." },
];

/** Simulated frequency of observation themes in a synthetic set of 120 inspection reports. Not real data. */
export const observationPatterns: { theme: string; topic: TopicId; count: number }[] = [
  { theme: "Audit trails not reviewed", topic: "audit-trail-review", count: 41 },
  { theme: "Shared or generic logins", topic: "shared-login", count: 33 },
  { theme: "Trial or unreported injections", topic: "testing-into-compliance", count: 29 },
  { theme: "Uncontrolled manual integration", topic: "reprocessing", count: 26 },
  { theme: "Incomplete laboratory records", topic: "complete-data", count: 22 },
  { theme: "Users can change system clocks", topic: "clock-sync", count: 14 },
  { theme: "Weak investigations", topic: "investigation", count: 12 },
];

export const inspectorQa: { id: string; question: string; answer: string; citationIds: string[]; sopIds: string[] }[] = [
  {
    id: "q1",
    question: "How do you make sure audit trails are reviewed before results are approved?",
    answer: "Audit trail review is a required step in SOP-QC-008 before second-person approval. IntegrityDesk ranks the entries that need attention so reviewers check every flag, and each decision is e-signed with a reason.",
    citationIds: ["pics-9-8-review", "a11-9"],
    sopIds: ["SOP-QC-008"],
  },
  {
    id: "q2",
    question: "Can anyone in the lab use a shared account?",
    answer: "Generic accounts are allowed only for system interfaces under SOP-QC-005. One shared account, lab3-shared, was used by people in October. It was disabled on 21 October and the affected approvals were repeated (CASE-029). A technical block on interactive use of generic accounts is part of the open CAPA.",
    citationIds: ["pics-9-5-shared", "cfr11-100a"],
    sopIds: ["SOP-QC-005"],
  },
  {
    id: "q3",
    question: "How do you know the instrument timestamps are correct?",
    answer: "Servers and workstations use NTP under SOP-IT-003. HPLC-07 has no NTP and runs about 3 minutes behind, so events are aligned from paired injection records and marked with a confidence level. Extending SOP-IT-003 to instrument controllers is an open gap.",
    citationIds: ["pics-9-5-clock"],
    sopIds: ["SOP-IT-003"],
  },
];
