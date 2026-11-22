import type { Excerpt, Topic, TopicId } from "./types";

/* Regulation corpus for the demo knowledge base.
 * "quote" items were checked word for word against the public source on the date shown.
 * "paraphrase" items are our own words and are labelled as paraphrases on screen. Where a paraphrase
 * carries a `fragment`, that fragment was checked word for word. The full list is in docs/CHECKPOINTS.md. */

const VERIFIED = "2026-11-15";
const PART_11 = "https://www.ecfr.gov/current/title-21/chapter-I/subchapter-A/part-11";
const PART_211 = "https://www.ecfr.gov/current/title-21/chapter-I/subchapter-C/part-211";
const ANNEX_11 = "https://health.ec.europa.eu/system/files/2016-11/annex11_01-2011_en_0.pdf";
const PICS = "https://picscheme.org/docview/4234";
const FDA_DI = "https://www.fda.gov/media/119267/download";

export const topics: Topic[] = [
  { id: "audit-trail", label: "Audit trails" },
  { id: "audit-trail-review", label: "Audit trail review" },
  { id: "e-signature", label: "Electronic signatures" },
  { id: "access-control", label: "Access control" },
  { id: "shared-login", label: "Shared logins" },
  { id: "reprocessing", label: "Integration and reprocessing" },
  { id: "testing-into-compliance", label: "Testing into compliance" },
  { id: "complete-data", label: "Complete data" },
  { id: "clock-sync", label: "Clock synchronisation" },
  { id: "investigation", label: "Investigations and CAPA" },
  { id: "data-transfer", label: "Data transfer between systems" },
];

export const topicLabel = (id: TopicId): string => topics.find((t) => t.id === id)?.label ?? id;

export const excerpts: Excerpt[] = [
  {
    id: "cfr11-10e",
    source: "21 CFR Part 11",
    ref: "§ 11.10(e)",
    heading: "Controls for closed systems: audit trails",
    kind: "quote",
    text: "Use of secure, computer-generated, time-stamped audit trails to independently record the date and time of operator entries and actions that create, modify, or delete electronic records. Record changes shall not obscure previously recorded information.",
    url: PART_11,
    verifiedOn: VERIFIED,
    topics: ["audit-trail"],
  },
  {
    id: "cfr11-10g",
    source: "21 CFR Part 11",
    ref: "§ 11.10(g)",
    heading: "Controls for closed systems: authority checks",
    kind: "quote",
    text: "Use of authority checks to ensure that only authorized individuals can use the system, electronically sign a record, access the operation or computer system input or output device, alter a record, or perform the operation at hand.",
    url: PART_11,
    verifiedOn: VERIFIED,
    topics: ["access-control"],
  },
  {
    id: "cfr11-50a",
    source: "21 CFR Part 11",
    ref: "§ 11.50(a)",
    heading: "Signature manifestations",
    kind: "quote",
    text: "Signed electronic records shall contain information associated with the signing that clearly indicates all of the following: (1) The printed name of the signer; (2) The date and time when the signature was executed; and (3) The meaning (such as review, approval, responsibility, or authorship) associated with the signature.",
    url: PART_11,
    verifiedOn: VERIFIED,
    topics: ["e-signature"],
  },
  {
    id: "cfr11-100a",
    source: "21 CFR Part 11",
    ref: "§ 11.100(a)",
    heading: "Electronic signatures: general requirements",
    kind: "quote",
    text: "Each electronic signature shall be unique to one individual and shall not be reused by, or reassigned to, anyone else.",
    url: PART_11,
    verifiedOn: VERIFIED,
    topics: ["e-signature", "shared-login"],
  },
  {
    id: "cfr211-68b",
    source: "21 CFR Part 211",
    ref: "§ 211.68(b)",
    heading: "Automatic, mechanical, and electronic equipment",
    kind: "quote",
    text: "Appropriate controls shall be exercised over computer or related systems to assure that changes in master production and control records or other records are instituted only by authorized personnel.",
    url: PART_211,
    verifiedOn: VERIFIED,
    topics: ["access-control", "audit-trail"],
  },
  {
    id: "cfr211-192",
    source: "21 CFR Part 211",
    ref: "§ 211.192",
    heading: "Production record review",
    kind: "quote",
    text: "Any unexplained discrepancy [...] or the failure of a batch or any of its components to meet any of its specifications shall be thoroughly investigated, whether or not the batch has already been distributed.",
    url: PART_211,
    verifiedOn: VERIFIED,
    topics: ["investigation", "testing-into-compliance"],
  },
  {
    id: "cfr211-194a",
    source: "21 CFR Part 211",
    ref: "§ 211.194(a)",
    heading: "Laboratory records",
    kind: "quote",
    text: "Laboratory records shall include complete data derived from all tests necessary to assure compliance with established specifications and standards, including examinations and assays",
    url: PART_211,
    verifiedOn: VERIFIED,
    topics: ["complete-data", "testing-into-compliance"],
  },
  {
    id: "a11-4-8",
    source: "EU GMP Annex 11 (2011)",
    ref: "Section 4.8",
    heading: "Validation: data migration",
    kind: "quote",
    text: "If data are transferred to another data format or system, validation should include checks that data are not altered in value and/or meaning during this migration process.",
    url: ANNEX_11,
    verifiedOn: VERIFIED,
    topics: ["data-transfer"],
  },
  {
    id: "a11-5",
    source: "EU GMP Annex 11 (2011)",
    ref: "Section 5",
    heading: "Data",
    kind: "quote",
    text: "Computerised systems exchanging data electronically with other systems should include appropriate built-in checks for the correct and secure entry and processing of data, in order to minimize the risks.",
    url: ANNEX_11,
    verifiedOn: VERIFIED,
    topics: ["data-transfer", "clock-sync"],
  },
  {
    id: "a11-9",
    source: "EU GMP Annex 11 (2011)",
    ref: "Section 9",
    heading: "Audit trails",
    kind: "quote",
    text: "For change or deletion of GMP-relevant data the reason should be documented. Audit trails need to be available and convertible to a generally intelligible form and regularly reviewed.",
    url: ANNEX_11,
    verifiedOn: VERIFIED,
    topics: ["audit-trail", "audit-trail-review", "reprocessing"],
    references: ["cfr11-10e"],
  },
  {
    id: "a11-12-1",
    source: "EU GMP Annex 11 (2011)",
    ref: "Section 12.1",
    heading: "Security",
    kind: "quote",
    text: "Physical and/or logical controls should be in place to restrict access to computerised system to authorised persons.",
    url: ANNEX_11,
    verifiedOn: VERIFIED,
    topics: ["access-control", "shared-login"],
  },
  {
    id: "a11-13",
    source: "EU GMP Annex 11 (2011)",
    ref: "Section 13",
    heading: "Incident management",
    kind: "quote",
    text: "The root cause of a critical incident should be identified and should form the basis of corrective and preventive actions.",
    url: ANNEX_11,
    verifiedOn: VERIFIED,
    topics: ["investigation"],
  },
  {
    id: "a11-14",
    source: "EU GMP Annex 11 (2011)",
    ref: "Section 14",
    heading: "Electronic signature",
    kind: "quote",
    text: "Electronic signatures are expected to: a. have the same impact as hand-written signatures within the boundaries of the company, b. be permanently linked to their respective record, c. include the time and date that they were applied.",
    url: ANNEX_11,
    verifiedOn: VERIFIED,
    topics: ["e-signature"],
    references: ["cfr11-50a"],
  },
  {
    id: "pics-9-5-shared",
    source: "PIC/S PI 041-1 (2021)",
    ref: "Section 9.5",
    heading: "System security: individual logins",
    kind: "paraphrase",
    text: "Every person who uses a computerised system should have their own login. Shared credentials break the link to the person who did the work, so shared passwords should not be allowed, even to save money.",
    fragment: "Shared login credentials do not allow for traceability to the individual who performed the activity.",
    url: PICS,
    verifiedOn: VERIFIED,
    topics: ["shared-login", "access-control"],
    references: ["cfr11-100a"],
  },
  {
    id: "pics-9-5-clock",
    source: "PIC/S PI 041-1 (2021)",
    ref: "Section 9.5",
    heading: "System security: clocks",
    kind: "paraphrase",
    text: "System clocks should be kept in step with connected systems, and only authorised people should be able to change them.",
    fragment: "The operating system clock should be synchronized with the clock of connected systems",
    url: PICS,
    verifiedOn: VERIFIED,
    topics: ["clock-sync", "access-control"],
  },
  {
    id: "pics-9-7-reproc",
    source: "PIC/S PI 041-1 (2021)",
    ref: "Section 9.7",
    heading: "Data capture: changes to data",
    kind: "paraphrase",
    text: "Changes to data, including manual integration and reprocessing, should follow approved procedures, happen only when needed, be done by designated people, and keep the original data.",
    fragment: "manual integrations and reprocessing of laboratory results should be performed in an approved and controlled manner",
    url: PICS,
    verifiedOn: VERIFIED,
    topics: ["reprocessing", "testing-into-compliance"],
    references: ["a11-9"],
  },
  {
    id: "pics-9-8-review",
    source: "PIC/S PI 041-1 (2021)",
    ref: "Section 9.8",
    heading: "Review of data: audit trails",
    kind: "paraphrase",
    text: "Audit trail review should be part of routine data review before approval. How often it happens, and who does it, should follow a risk assessment.",
    fragment: "The review of audit trails should be part of the routine data review within the approval process.",
    url: PICS,
    verifiedOn: VERIFIED,
    topics: ["audit-trail-review"],
    references: ["a11-9"],
  },
  {
    id: "fda-di-testing",
    source: "FDA guidance: Data Integrity and Compliance With Drug CGMP (Dec 2018)",
    ref: "Questions and answers",
    heading: "Testing into compliance",
    kind: "paraphrase",
    text: "The guidance treats testing samples until a passing result is obtained as inconsistent with CGMP, and says actual samples should not be used in preliminary or system suitability runs as a way to preview results.",
    url: FDA_DI,
    verifiedOn: VERIFIED,
    topics: ["testing-into-compliance", "complete-data"],
    references: ["cfr211-194a", "cfr211-192"],
  },
  {
    id: "fda-di-review",
    source: "FDA guidance: Data Integrity and Compliance With Drug CGMP (Dec 2018)",
    ref: "Questions and answers",
    heading: "Audit trail review",
    kind: "paraphrase",
    text: "The guidance recommends that audit trails which capture changes to critical data are reviewed with each record and before the record is finally approved.",
    url: FDA_DI,
    verifiedOn: VERIFIED,
    topics: ["audit-trail-review"],
    references: ["cfr11-10e", "cfr211-194a"],
  },
  {
    id: "fda-di-shared",
    source: "FDA guidance: Data Integrity and Compliance With Drug CGMP (Dec 2018)",
    ref: "Questions and answers",
    heading: "Shared login accounts",
    kind: "paraphrase",
    text: "The guidance says shared login accounts do not let actions be attributed to one person, so each person needs a unique login and password.",
    url: FDA_DI,
    verifiedOn: VERIFIED,
    topics: ["shared-login", "access-control"],
    references: ["cfr211-68b"],
  },
];

export const excerptsById = new Map(excerpts.map((e) => [e.id, e]));

/** Sources whose exact wording could not be downloaded in this build. Shown next to their paraphrases. */
export const UNVERIFIED_WORDING_SOURCES = new Set(["FDA guidance: Data Integrity and Compliance With Drug CGMP (Dec 2018)"]);

export type SearchMode = "keyword" | "vector" | "hybrid" | "graph";

/** Precomputed results for the suggested queries, one ranked list per mode. Scores are simulated. */
export const cannedSearches: { query: string; results: Record<SearchMode, { id: string; score: number; why: string }[]> }[] = [
  {
    query: "trial injections before the official run",
    results: {
      keyword: [{ id: "cfr211-194a", score: 0.41, why: "Matches \"tests\" and \"assays\"." }],
      vector: [
        { id: "fda-di-testing", score: 0.88, why: "Closest meaning: preliminary runs used to preview results." },
        { id: "cfr211-194a", score: 0.74, why: "Complete data from all tests, including unreported runs." },
        { id: "pics-9-7-reproc", score: 0.58, why: "Controlled changes to laboratory data." },
      ],
      hybrid: [
        { id: "fda-di-testing", score: 0.84, why: "High on meaning, medium on terms." },
        { id: "cfr211-194a", score: 0.79, why: "High on both." },
        { id: "cfr211-192", score: 0.52, why: "Investigation of discrepancies." },
      ],
      graph: [
        { id: "fda-di-testing", score: 0.9, why: "Seed node for Testing into compliance." },
        { id: "cfr211-194a", score: 0.81, why: "Referenced by the seed." },
        { id: "cfr211-192", score: 0.77, why: "Referenced by the seed." },
        { id: "pics-9-7-reproc", score: 0.6, why: "Shares the Testing into compliance topic." },
      ],
    },
  },
  {
    query: "shared login used for approval",
    results: {
      keyword: [
        { id: "pics-9-5-shared", score: 0.66, why: "Matches \"shared\" and \"login\"." },
        { id: "fda-di-shared", score: 0.62, why: "Matches \"shared\" and \"login\"." },
      ],
      vector: [
        { id: "pics-9-5-shared", score: 0.9, why: "Traceability to an individual." },
        { id: "cfr11-100a", score: 0.83, why: "Signatures unique to one person." },
        { id: "fda-di-shared", score: 0.81, why: "Attributable actions." },
      ],
      hybrid: [
        { id: "pics-9-5-shared", score: 0.91, why: "High on both." },
        { id: "fda-di-shared", score: 0.84, why: "High on both." },
        { id: "cfr11-100a", score: 0.71, why: "High on meaning." },
      ],
      graph: [
        { id: "pics-9-5-shared", score: 0.92, why: "Seed node for Shared logins." },
        { id: "cfr11-100a", score: 0.86, why: "Referenced by the seed." },
        { id: "fda-di-shared", score: 0.82, why: "Shares the Shared logins topic." },
        { id: "cfr211-68b", score: 0.64, why: "Referenced by a neighbour." },
        { id: "a11-12-1", score: 0.6, why: "Shares the Access control topic." },
      ],
    },
  },
  {
    query: "instrument clock out of sync",
    results: {
      keyword: [{ id: "pics-9-5-clock", score: 0.58, why: "Matches \"clock\"." }],
      vector: [
        { id: "pics-9-5-clock", score: 0.89, why: "Clock synchronisation with connected systems." },
        { id: "a11-5", score: 0.67, why: "Built-in checks when systems exchange data." },
        { id: "cfr11-10e", score: 0.55, why: "Time-stamped audit trails." },
      ],
      hybrid: [
        { id: "pics-9-5-clock", score: 0.9, why: "High on both." },
        { id: "a11-5", score: 0.6, why: "Medium on meaning." },
      ],
      graph: [
        { id: "pics-9-5-clock", score: 0.91, why: "Seed node for Clock synchronisation." },
        { id: "a11-5", score: 0.7, why: "Shares the Clock synchronisation topic." },
        { id: "a11-4-8", score: 0.55, why: "Shares the Data transfer topic with a neighbour." },
      ],
    },
  },
  {
    query: "reason required for re-integration",
    results: {
      keyword: [{ id: "a11-9", score: 0.44, why: "Matches \"reason\"." }],
      vector: [
        { id: "pics-9-7-reproc", score: 0.87, why: "Manual integration under approved procedures." },
        { id: "a11-9", score: 0.82, why: "Reasons documented for changes." },
        { id: "cfr11-10e", score: 0.7, why: "Changes must not obscure earlier records." },
      ],
      hybrid: [
        { id: "a11-9", score: 0.86, why: "High on both." },
        { id: "pics-9-7-reproc", score: 0.83, why: "High on meaning." },
        { id: "cfr11-10e", score: 0.66, why: "Medium on both." },
      ],
      graph: [
        { id: "a11-9", score: 0.9, why: "Seed node for Audit trails." },
        { id: "cfr11-10e", score: 0.84, why: "Referenced by the seed." },
        { id: "pics-9-7-reproc", score: 0.8, why: "References the seed." },
        { id: "pics-9-8-review", score: 0.66, why: "References the seed." },
      ],
    },
  },
];
