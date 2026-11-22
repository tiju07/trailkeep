import type { CaseRecord } from "./types";

/* Six investigation cases. CASE-031 carries a full agent run for FLG-0412. All synthetic. */

export const cases: CaseRecord[] = [
  {
    id: "CASE-031",
    title: "Batch 24-0917 assay: trial injections and re-integration",
    status: "Awaiting QA approval",
    owner: "u-09",
    opened: "2026-10-22T07:40:00Z",
    flagIds: ["FLG-0412"],
    summary: "Opened automatically from FLG-0412 because its risk score is above 90. The agent collected evidence from three systems and drafted a report and CAPA for QA. The reviewer decision on the flag is still pending.",
    agent: {
      steps: [
        { id: "s1", name: "Evidence collector", tool: "query_events", output: "Pulled 24 events from CDS North, HPLC-07 and LIMS for SEQ-8811 and SEQ-8812. Aligned HPLC-07 by +180 s.", durationMs: 1400 },
        { id: "s2", name: "Root-cause analyst", tool: "compare_hypotheses", output: "Two hypotheses. Testing into compliance is more likely: 6 supporting events, 2 contradicting.", durationMs: 2100 },
        { id: "s3", name: "Regulation citer", tool: "graph_search, check_citation", output: "5 citations found through the Testing into compliance and Audit trails topics. All 5 exist in the corpus.", durationMs: 1200 },
        { id: "s4", name: "Report writer", tool: "draft_report", output: "Drafted 4 report sections and 5 CAPA actions. Waiting for QA approval.", durationMs: 1800 },
      ],
      evidence: [
        { id: "E1", eventId: "ev-412-03", system: "cds-n", summary: "Vial 12 injected in SEQ-8811, type Equilibration, not reportable." },
        { id: "E2", eventId: "ev-412-07", system: "cds-n", summary: "Trial result 97.4% integrated and not reported." },
        { id: "E3", eventId: "ev-412-16", system: "cds-n", summary: "Official result 97.6%, below the 98.0% limit." },
        { id: "E4", eventId: "ev-412-20", system: "cds-n", summary: "Fourth re-integration moved the result to 98.3%." },
        { id: "E5", eventId: "ev-412-21", system: "cds-n", summary: "INJ03 deleted for \"vial error\"." },
        { id: "E6", eventId: "ev-412-15", system: "inst-07", summary: "HPLC-07 recorded INJ03 as STATUS=OK." },
        { id: "E7", eventId: "ev-412-09", system: "cds-n", summary: "Reference standard integrated once, no changes." },
        { id: "E8", eventId: "ev-412-17", system: "cds-n", summary: "Reason \"baseline noise\" recorded for re-integration 1." },
        { id: "E9", eventId: "ev-412-02", system: "cds-n", summary: "Equilibration sequence created, a type the SOP allows." },
        { id: "E10", eventId: "ev-412-22", system: "lims", summary: "98.3% entered in LIMS 6 minutes after the deletion." },
      ],
      hypotheses: [
        {
          id: "H1",
          title: "The result was tested into compliance",
          likelihood: "More likely",
          supporting: [
            { text: "The same sample vial was injected twice before the official run, and the trial result was not reported.", evidenceIds: ["E1", "E2"] },
            { text: "The official result started below the limit and passed only after the fourth re-integration.", evidenceIds: ["E3", "E4"] },
            { text: "The deletion reason contradicts the instrument record.", evidenceIds: ["E5", "E6"] },
            { text: "The passing value went into LIMS minutes after the deletion.", evidenceIds: ["E10"] },
          ],
          contradicting: [
            { text: "A reason was recorded for three of the four re-integrations.", evidenceIds: ["E8"] },
            { text: "Equilibration sequences are allowed by the SOP, so the sequence type alone is not a violation.", evidenceIds: ["E9"] },
          ],
          citationIds: ["fda-di-testing", "cfr211-194a", "pics-9-7-reproc"],
        },
        {
          id: "H2",
          title: "A real baseline problem on an ageing column",
          likelihood: "Less likely",
          supporting: [
            { text: "Two re-integrations cite baseline noise.", evidenceIds: ["E8"] },
            { text: "The equilibration sequence could have been used to condition the column.", evidenceIds: ["E9"] },
          ],
          contradicting: [
            { text: "The reference standard in the same sequence needed no re-integration.", evidenceIds: ["E7"] },
            { text: "The instrument reported INJ03 as normal, so \"vial error\" is not supported.", evidenceIds: ["E5", "E6"] },
            { text: "No column change or maintenance entry exists for HPLC-07 that week.", evidenceIds: [] },
          ],
          citationIds: ["a11-9", "cfr211-192"],
        },
      ],
      report: [
        {
          heading: "What happened",
          body: "On 21 October an analyst on Shift B injected sample vial 12 of batch 24-0917 twice in a non-reportable equilibration sequence, then ran the official assay. The official result of 97.6% was below the 98.0% limit and was re-integrated four times until it read 98.3%. A later injection was deleted with a reason the instrument record does not support.",
          citationIds: ["cfr211-194a"],
        },
        {
          heading: "Most likely cause",
          body: "The pattern matches testing into compliance: trial injections, repeated re-integration across the limit and an unsupported deletion. The baseline-problem hypothesis is weaker because the reference standard in the same run needed no changes.",
          citationIds: ["fda-di-testing", "pics-9-7-reproc"],
        },
        {
          heading: "Impact",
          body: "The reported result for batch 24-0917 cannot be relied on. The batch has not been released. Other batches tested by the same analyst on HPLC-07 in the last 90 days should be reviewed.",
          citationIds: ["cfr211-192"],
        },
        {
          heading: "Data handling",
          body: "All original injections, including the trial runs and the deleted injection, are kept and form part of the record. Audit trail entries for the re-integrations were reviewed with the result.",
          citationIds: ["a11-9"],
        },
      ],
      capa: [
        { id: "C1", type: "Corrective", action: "Invalidate the 98.3% result for batch 24-0917 and retest under supervision.", owner: "u-08", due: "2026-10-29", status: "Proposed" },
        { id: "C2", type: "Corrective", action: "Review all HPLC-07 results by this analyst from the last 90 days.", owner: "u-10", due: "2026-11-12", status: "Proposed" },
        { id: "C3", type: "Preventive", action: "Configure CDS North to block sample vials in non-reportable sequence types without QA approval.", owner: "u-12", due: "2026-11-30", status: "Proposed" },
        { id: "C4", type: "Preventive", action: "Require a reason code for every re-integration and cap manual changes at two before second-person review.", owner: "u-12", due: "2026-11-30", status: "Proposed" },
        { id: "C5", type: "Preventive", action: "Connect HPLC-07 to the site NTP server and restrict clock changes to system admins.", owner: "u-12", due: "2026-11-15", status: "Proposed" },
      ],
    },
  },
  {
    id: "CASE-029",
    title: "Shared account lab3-shared used for approvals",
    status: "CAPA in progress",
    owner: "u-10",
    opened: "2026-10-20T13:10:00Z",
    flagIds: ["FLG-0407", "FLG-0403"],
    summary: "The generic CDS South account lab3-shared approved a second-person review and edited a processing method. Account disabled on 21 October.",
    outcome: "Confirmed. Account disabled, affected approvals repeated by named reviewers, access review scheduled.",
  },
  {
    id: "CASE-027",
    title: "HPLC-07 log gap and manual clock change",
    status: "Investigating",
    owner: "u-09",
    opened: "2026-10-19T08:00:00Z",
    flagIds: ["FLG-0398"],
    summary: "HPLC-07 wrote no log entries for 47 minutes during a stability run and its clock was then set by hand. Waiting for the vendor to explain the firmware log behaviour.",
  },
  {
    id: "CASE-024",
    title: "SEQ-8761 total impurities re-integrated into specification",
    status: "Closed",
    owner: "u-10",
    opened: "2026-08-14T09:00:00Z",
    closed: "2026-09-02T16:00:00Z",
    flagIds: [],
    summary: "From archived flag FLG-0291. Four re-integrations moved total impurities from 0.52% to 0.49%, under the 0.50% limit.",
    outcome: "Confirmed. Result invalidated, batch retested and failed, analyst retrained. Re-integration cap added to SOP-QC-021.",
  },
  {
    id: "CASE-022",
    title: "Apparent gaps caused by HPLC-07 clock drift",
    status: "Closed",
    owner: "u-09",
    opened: "2026-07-03T10:00:00Z",
    closed: "2026-07-10T12:00:00Z",
    flagIds: [],
    summary: "From archived flag FLG-0244. Gaps and mismatched times between CDS North and HPLC-07 traced to the instrument clock running behind.",
    outcome: "Dismissed as a data integrity issue. Clock drift documented, alignment rule added to ingestion.",
  },
  {
    id: "CASE-019",
    title: "RUN-5302 sample injected during system suitability",
    status: "Closed",
    owner: "u-11",
    opened: "2026-05-11T08:30:00Z",
    closed: "2026-06-20T15:00:00Z",
    flagIds: [],
    summary: "From archived flag FLG-0187. A sample vial was injected during system suitability before the official run, and the official result passed.",
    outcome: "Confirmed. CDS South configured to block sample vials in suitability sets. Two analysts retrained.",
  },
];

export const casesById = new Map(cases.map((c) => [c.id, c]));
