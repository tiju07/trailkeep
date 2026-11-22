# Walkthrough storyboard

Eight scenes, 59 seconds in total, looping. Every scene renders the real screen components from `src/components/screens/` with fixture data from `src/fixtures/`, and only adds timing on top. Times are seconds from the start of the scene. Coordinates for the cursor are design pixels inside the window content (desktop 1120 x 640 below the window chrome, compact 420 x 660) and are measured from the real elements by `scripts/measure-scenes.ts`.

The brief's storyboard is about 62 seconds. I trimmed it to 59 to stay inside the 40 to 60 second budget: scene 2 and scene 5 lose one second each, scene 7 loses one, and scene 8 gains one so the gap table can be read.

Safeguard moments: required reason and e-signature (scene 4), read-and-draft-only agent banner (scene 5), existence-checked citation and QA approval gate (scene 6), tamper-evident chain (scene 7). Edge case handled well: HPLC-07's clock runs 3 minutes behind and is aligned with a confidence marker (scene 2); a silent edit is caught at the exact record (scene 7).

| # | Title | Caption | Duration |
|---|---|---|---|
| 1 | Review by exception | Instead of reading every line, reviewers see a short, ranked queue. | 6 s |
| 2 | See all systems at once | One timeline across every instrument and system, even when a clock is wrong. | 9 s |
| 3 | Explained, not a black box | Each flag says which rules fired and shows similar past cases. | 6 s |
| 4 | Sign the decision | A reviewer confirms with a reason and an e-signature. | 8 s |
| 5 | The investigation agent | Evidence, hypotheses and citations, drafted for QA to approve. | 9 s |
| 6 | Every citation is checked | Each citation points to a real passage, checked automatically. | 8 s |
| 7 | Tamper-evident audit trail | Every action is chained, and a change anywhere breaks the chain. | 8 s |
| 8 | Be ready for inspection | Gaps between regulator themes and your SOPs, found in advance. | 5 s |

## 1. Review by exception (6 s)
- Screen: Dashboard stat strip and the exception queue (`DashboardStats`, `QueueTable`; compact: `QueueCards`).
- 0.0: Dashboard visible. Stat values count up from 0 over 0.0 to 1.0 (open flags 28, high risk 3, reviewed today 2 of 12, open cases 3).
- 0.5: The queue shows six recent flags in detection order (FLG-0412 last).
- 1.8 to 2.8: Rows slide into risk order. FLG-0412 moves to the top.
- 3.0: A ring highlights the FLG-0412 row. Hold to 6.0.
- Cursor: enters at 3.2 and rests on the FLG-0412 title at 4.2 (no click).
- Fixtures: `flags` (FLG-0412, 0407, 0394, 0404, 0405, 0398), `dashboardCounts()`.

## 2. See all systems at once (9 s)
- Screen: flag page header and evidence timeline for FLG-0412 (`FlagHeader`, `TimelineLanes`, `ClockNote`; compact: `TimelineList`).
- 0.0: Queue still visible with the cursor on FLG-0412. Click at 0.3.
- 0.6: Flag header for FLG-0412 appears with empty lanes for CDS North, HPLC-07 and LIMS.
- 1.0 to 6.0: The 24 events appear in aligned time order: login, the trial sequence and two trial injections (red), the official sequence, injections, integration, four re-integrations (red), the deletion (red), the LIMS entry and submit.
- 6.2: Clock note appears: "HPLC-07 log clock runs 3 minutes behind. Its events are shifted +180 s ... Confidence: High." A ring marks the HPLC-07 lane label.
- 5.6 to 6.6: The cursor moves to the clock note.
- Hold 6.6 to 9.0 for reading.
- Fixtures: `events` ev-412-01 to ev-412-24, `alignedEvents()` (offset computed from 5 paired injections).

## 3. Explained, not a black box (6 s)
- Screen: `ExplanationPanel` and `SimilarCases` for FLG-0412.
- 0.2 to 2.4: The plain-words explanation types in (short version, 55 characters per second).
- 0.6 to 2.6: Rule chips light one by one: R-TRIAL, R-REINT, R-DEL, R-AFTER, R-CLOCK.
- 3.0 and 3.5: CASE-024 and CASE-019 appear as similar past cases.
- Hold 3.8 to 6.0.
- Fixtures: `flags` FLG-0412 `ruleEvidence`, `cases` CASE-024, CASE-019.

## 4. Sign the decision (8 s)
- Screen: `DecisionForm`, `SignatureForm` in a dialog, then a new audit row.
- 0.4: Cursor moves to Confirm, clicks at 0.9.
- 1.1 to 2.8: Reason types: "Trial injections, then re-integration across the limit. Data integrity concern."
- 3.2: Cursor clicks Sign decision. 3.5: signature dialog appears with printed name Sofia Marchetti, date and time, meaning "Review. I confirm this flag is a data integrity concern."
- 4.0 to 4.8: Password dots fill.
- 5.1: Cursor clicks Sign. 5.1 to 5.7: "Signing". 5.7: "Signed and added to the audit log".
- 6.0 to 6.3: The dialog closes. The decision panel now shows "Decision signed" with the signature manifestation, and the status pill reads Confirmed.
- 6.3: A new audit record card slides in: #21 flag.confirm FLG-0412 by Sofia Marchetti, with its real SHA-256 hash and the previous hash. The cursor moves to it. Hold to 8.0.

## 5. The investigation agent (9 s)
- Screen: `AgentBanner`, `AgentSteps`, `HypothesisCard` for CASE-031.
- 0.0: Banner: "Read and draft only. The agent can read records and draft text for QA. It has no permission to edit, delete or sign any record."
- 0.4 to 4.4: Four steps progress one after another: Evidence collector, Root-cause analyst, Regulation citer, Report writer.
- 4.6: H1 "The result was tested into compliance" appears; its supporting and contradicting lines reveal over 4.8 to 6.0.
- 6.2: H2 appears (desktop) and the hold runs to 9.0.
- Fixtures: `cases` CASE-031 `agent`.

## 6. Every citation is checked (8 s)
- Screen: H1 citation chips, `ExcerptCard` with the existence mark, `CapaTable`, approval panel.
- 0.5: Cursor moves to the "21 CFR Part 211 § 211.194(a)" chip, clicks at 1.0.
- 1.2: The excerpt opens: verbatim quote, source, "Existence checked", "Checked against source 2026-11-15".
- 3.0 to 4.2: CAPA rows appear one by one.
- 4.8: Cursor clicks "Approve as QA head". 5.4: approval card shows Elena Petrova, date and time, meaning "Approval". CAPA statuses turn to Approved. Hold to 8.0.

## 7. Tamper-evident audit trail (8 s)
- Screen: `ChainStrip` and the result callout from the audit log page.
- 0.3: Cursor clicks Verify chain. 0.4 to 2.0: blocks 1 to 21 turn green one by one. 2.1: "Chain intact" callout.
- 3.4: Cursor clicks "Simulate a silent edit to record 7". Record 7's detail changes to "Signed (Review). Reason: looks fine" and is marked edited.
- 4.3: Cursor clicks Verify chain. 4.4 to 5.0: blocks 1 to 6 turn green, block 7 turns red, 8 to 21 turn pale red.
- 5.2: "Chain broken at record 7" callout. Hold to 8.0.
- The statuses shown come from `verifyChain` run once at module load on the real fixture log and its tampered copy, so the red block is the true first bad record.

## 8. Be ready for inspection (5 s)
- Screen: `GapTable` (and `ObservationChart` on desktop) from the readiness page.
- 0.2 to 1.6: Gap rows appear.
- 2.0: The two Gap rows (clock synchronisation for all systems, no trial injections of samples) are highlighted. Hold to 5.0, then the walkthrough loops.

## Compact (phone) layout
Every scene uses `AppShell compact` and the phone versions of the same components: queue cards, the timeline list, stacked panels, a full-width signature sheet. Cursor paths are measured separately for compact.

## Reduced motion
The design system's `Walkthrough` does not autoplay, shows each scene at its final state and offers previous and next. Final states were chosen to be meaningful on their own (for example scene 7 ends on the broken chain).
