# Checkpoints

This file replaces the stop-and-wait checkpoints in the brief. Each section records what I would have shown or asked at that checkpoint, then I kept going. Anything that needs a decision from you is under "Needs user" at the end.

## Audit of the resumed build (2026-11-15)

Commands run at the start of this session:

| Command | Result |
| --- | --- |
| `pnpm install` | Already up to date (pnpm 12.14.0, Node 24.11.1) |
| `pnpm typecheck` | Pass |
| `pnpm lint` | 1 error: `src/components/site/SiteHeader.tsx` used `<a href="/">` instead of `next/link` |
| `pnpm build` | Pass. Routes: `/`, `/_not-found`, `/login`, `/signup` |

### Finished (verified by reading the files)
- Scaffold: Next.js 16.4.6 static export (`output: "export"`, `trailingSlash`, unoptimized images), React 19, TypeScript strict with `noUncheckedIndexedAccess`, ESLint (next core-web-vitals + typescript), Prettier, PostCSS with Tailwind v4, Vitest, Playwright, axe, `serve`.
- Vendored design system in `src/design-system/` is byte-identical to `~/Desktop/PlayingAround/design-system/src/`. `docs/DESIGN.md` is identical to the upstream `DESIGN.md`.
- Root layout with `lang="en"`, `data-accent="cyan"`, inline `themeInitScript`, metadata base, Open Graph and Twitter defaults.
- `/login` and `/signup` render `ClosedAuthCard`. `not-found.tsx` is branded with links home, to the app and About me.
- `SiteHeader` (local copy of `SiteNav` with a quiet Sign in link), `Footer` (wraps `SiteFooter`), `MarketingPage` with a skip link.
- `src/lib/meta.ts` (per-page metadata helper) and `src/lib/site.ts` (product constants, placeholder site URL).

### Partial
- Fixtures: `types.ts` (complete type model), `world.ts` (4 systems, 12 users, 9 rules, shift hours), `events.ts` (evidence events for 4 flags). Missing: flags, cases, regulation corpus, SOPs, audit log, dashboard series.
- `layout.tsx` references `/icon.svg` and `/og.png`, neither existed.
- `layout.tsx` comment mentions `scripts/csp.mjs`, which did not exist.

### Missing (against the brief)
- `src/app/app/*` Explore routes and every screen component.
- Hash chain code and tests. No unit tests at all, no `vitest.config.ts`, no `playwright.config.ts`.
- `src/lib/simulate/`, derived-view functions.
- Walkthrough scenes, `docs/WALKTHROUGH.md`, the real landing page (`page.tsx` was a one-line placeholder).
- `public/` was empty: no `_headers`, `robots.txt`, `sitemap.xml`, favicon, `og.png`.
- README, CI workflow, `docs/DESIGN_SYSTEM_REQUESTS.md`.

## Phase 2: fixtures and screens (done)

What I would have shown at this checkpoint: screenshots of every `/app` route on phone, tablet and desktop in both themes. They are produced by the Playwright suite in `artifacts/e2e/<device>/` (136 PNGs, not committed; `artifacts/` is git-ignored).

- Fixtures: 4 systems, 12 users, 9 rules, 40 flags (4 with full evidence timelines: FLG-0412, 0407, 0405, 0398), 6 cases (CASE-031 with a full agent run), 20 regulation passages with a hand-built relationship graph and precomputed search results, 12 SOPs, gap report, inspector questions, a 20-record audit log, dashboard series. Schema checks in `tests/unit/fixtures.test.ts`.
- Hash chain: `src/lib/hashchain.ts` (Web Crypto SHA-256 over canonical JSON). The stored hashes in `src/fixtures/audit-log.ts` were produced by the same code (`pnpm seal`). Tests cover a known digest, a valid chain, an edited record (fails at that record), a re-hashed forgery (fails at the next link), a deleted record and an append.
- Screens: dashboard, exception queue (filters, search, J and K, Enter, card list on phones), flag detail (swim lanes with clock-confidence markers, zoom and pan, list view, raw rows, rules, similar cases, regulations, decision with required reason and e-signature dialog), cases list and case view (agent steps with replay, hypotheses, evidence, citations with existence check, draft report, CAPA, QA approval), regulations (keyword search runs for real; vector, hybrid and graph are precomputed and labelled Simulated; graph neighbourhood with a table alternative), readiness, audit log (verify chain, silent-edit toggle).
- Signing a decision appends a real, hashed record to the in-memory log, which the audit page then verifies.

## Phase 3: storyboard (done, not approved)

`docs/WALKTHROUGH.md`. I trimmed the brief's 62 seconds to 59 to fit the 40 to 60 second rule. Built without waiting for approval, as instructed.

## Phase 4: walkthrough (done)

- 8 scenes in `src/components/walkthrough/scenes.tsx`, built on the same presentational components as the workspace (`src/components/screens/parts/`).
- Desktop and compact (phone) layouts for every scene. Cursor targets are measured from the real elements (`scripts/measure-scenes.ts` against a dev-only preview route) and stored in `targets.ts`.
- The walkthrough's hashes are real: the signed record and both chain checks are computed in the browser on load.
- Reduced motion: no autoplay, final states, previous and next (Playwright test).
- Frame screenshots I looked at: every scene at its end state on desktop and phone in light and dark, plus mid-scene frames for scenes 1, 2, 4, 6 and 7 (`artifacts/frames/`, `artifacts/e2e/*/walkthrough-*.png`). Problems found and fixed: scene 1 row height and ring offset, scene 2 empty space and cursor end point, scene 4 toast covering the dialog and an inconsistent reason, scene 5 steps overflowing, scene 6 CAPA table using the wide layout in a half column, scene 6 phone approval off screen, scene 7 chain wrapping, scene 8 truncated labels, scene 1 first frame nearly empty.

## Phase 5: landing page (done)

Hero with badge, headline, lede, two buttons and the lazy-loaded walkthrough (space reserved, CLS 0), stack marquee, how it works, features, under the hood (inline SVG architecture and four design decisions, described as how the full system is designed), FAQ, CTA band with About me, footer. No invented numbers, logos or testimonials. `public/og.png` rendered from `/og/` by `scripts/og.ts`.

## Phase 6: polish and tests (done)

Verified on 2026-11-15:

| Check | Result |
| --- | --- |
| `pnpm lint` | 0 errors, 0 warnings |
| `pnpm typecheck` | Pass |
| `pnpm test` | 30 tests in 3 files pass |
| `pnpm build` | 59 static HTML pages; CSP written for 59 pages (60 rules, longest line 480 characters) |
| `pnpm e2e` | 138 passed, 14 skipped (keyboard and wide-layout flows are skipped on phones by design) on iPhone 13 (WebKit), Pixel 7, iPad (WebKit) and 1440 px Chrome |
| axe | Zero serious or critical violations on 13 routes, light and dark, all four devices |
| Runtime requests | None leave the site (asserted on every route) |
| Console | No errors (asserted on every route) |
| Horizontal scroll | None on any route at any tested width |
| CSP | Pages load and work with their generated CSP (Playwright injects it; `upgrade-insecure-requests` is dropped only because the test server is http) |

Issues the tests found and I fixed: light status colours below 4.5:1 (local token override), timeline markers too close for the 24 px target rule (markers are now pointer shortcuts; the list view and raw rows are the keyboard path), citation chip accessible name not matching its text, phone tables overflowing without a focusable region, a theme-toggle race in the test, a flaky 404 assertion.

### Lighthouse notes (mobile)

| Run | Page | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Lighthouse 12.8.2 CLI against `pnpm serve` | `/` | 97 | 100 | 100 | 100 | 2.5 s | 0 | 30 ms |
| Lighthouse 12.8.2 CLI against `pnpm serve` | `/app/exceptions/FLG-0412/` | 97 | 100 | 100 | 100 | 2.6 s | 0 | 10 ms |
| LHCI 0.16.1 (Lighthouse 13.6.0), `lighthouserc.json` | `/` | 100 | 100 | 100 | 100 | 0.8 s | 0 | 40 ms |
| LHCI 0.16.1 (Lighthouse 13.6.0), `lighthouserc.json` | `/app/exceptions/FLG-0412/` | 100 | 100 | 100 | 100 | 0.8 s | 0 | 10 ms |

Landing JavaScript: 192.9 kB gzip (level 9), 165.7 kB brotli, 198.4 kB as transferred by `serve`. Budget 200 kB gzip. It was 204.9 kB before I split the presentational screen pieces into `screens/parts/` so the walkthrough no longer pulls in whole page modules. There is little headroom: React DOM and the Next runtime are about 116 kB of it.

## Regulation excerpts and sources

All are in `src/fixtures/regulations.ts`. Quotes were checked word for word on 2026-11-15 against text downloaded from the public source (eCFR versioner API for 21 CFR, the European Commission PDF for Annex 11, the PIC/S PDF). `[...]` marks an omission inside a quote.

| Id | Source and section | Kind | Text |
| --- | --- | --- | --- |
| cfr11-10e | 21 CFR Part 11, § 11.10(e) | Quote | "Use of secure, computer-generated, time-stamped audit trails to independently record the date and time of operator entries and actions that create, modify, or delete electronic records. Record changes shall not obscure previously recorded information." |
| cfr11-10g | 21 CFR Part 11, § 11.10(g) | Quote | "Use of authority checks to ensure that only authorized individuals can use the system, electronically sign a record, access the operation or computer system input or output device, alter a record, or perform the operation at hand." |
| cfr11-50a | 21 CFR Part 11, § 11.50(a) | Quote | "Signed electronic records shall contain information associated with the signing that clearly indicates all of the following: (1) The printed name of the signer; (2) The date and time when the signature was executed; and (3) The meaning (such as review, approval, responsibility, or authorship) associated with the signature." |
| cfr11-100a | 21 CFR Part 11, § 11.100(a) | Quote | "Each electronic signature shall be unique to one individual and shall not be reused by, or reassigned to, anyone else." |
| cfr211-68b | 21 CFR Part 211, § 211.68(b) | Quote | "Appropriate controls shall be exercised over computer or related systems to assure that changes in master production and control records or other records are instituted only by authorized personnel." |
| cfr211-192 | 21 CFR Part 211, § 211.192 | Quote | "Any unexplained discrepancy [...] or the failure of a batch or any of its components to meet any of its specifications shall be thoroughly investigated, whether or not the batch has already been distributed." |
| cfr211-194a | 21 CFR Part 211, § 211.194(a) | Quote | "Laboratory records shall include complete data derived from all tests necessary to assure compliance with established specifications and standards, including examinations and assays" |
| a11-4-8 | EU GMP Annex 11 (2011), Section 4.8 | Quote | "If data are transferred to another data format or system, validation should include checks that data are not altered in value and/or meaning during this migration process." |
| a11-5 | EU GMP Annex 11 (2011), Section 5 | Quote | "Computerised systems exchanging data electronically with other systems should include appropriate built-in checks for the correct and secure entry and processing of data, in order to minimize the risks." |
| a11-9 | EU GMP Annex 11 (2011), Section 9 | Quote | "For change or deletion of GMP-relevant data the reason should be documented. Audit trails need to be available and convertible to a generally intelligible form and regularly reviewed." |
| a11-12-1 | EU GMP Annex 11 (2011), Section 12.1 | Quote | "Physical and/or logical controls should be in place to restrict access to computerised system to authorised persons." |
| a11-13 | EU GMP Annex 11 (2011), Section 13 | Quote | "The root cause of a critical incident should be identified and should form the basis of corrective and preventive actions." |
| a11-14 | EU GMP Annex 11 (2011), Section 14 | Quote | "Electronic signatures are expected to: a. have the same impact as hand-written signatures within the boundaries of the company, b. be permanently linked to their respective record, c. include the time and date that they were applied." |
| pics-9-5-shared | PIC/S PI 041-1 (2021), Section 9.5 | Paraphrase, with checked fragment | Fragment: "Shared login credentials do not allow for traceability to the individual who performed the activity." |
| pics-9-5-clock | PIC/S PI 041-1 (2021), Section 9.5 | Paraphrase, with checked fragment | Fragment: "The operating system clock should be synchronized with the clock of connected systems" |
| pics-9-7-reproc | PIC/S PI 041-1 (2021), Section 9.7 | Paraphrase, with checked fragment | Fragment: "manual integrations and reprocessing of laboratory results should be performed in an approved and controlled manner" |
| pics-9-8-review | PIC/S PI 041-1 (2021), Section 9.8 | Paraphrase, with checked fragment | Fragment: "The review of audit trails should be part of the routine data review within the approval process." |
| fda-di-testing | FDA guidance, Data Integrity and Compliance With Drug CGMP (Dec 2018) | Paraphrase, wording not checked | Testing until a passing result is obtained is inconsistent with CGMP; actual samples should not be used in preliminary or system suitability runs to preview results. |
| fda-di-review | Same FDA guidance | Paraphrase, wording not checked | Audit trails that capture changes to critical data should be reviewed with each record and before final approval. |
| fda-di-shared | Same FDA guidance | Paraphrase, wording not checked | Shared login accounts do not let actions be attributed to one person. |

PIC/S section numbers were taken from the headings that precede each passage in the PDF. The FDA PDF (`https://www.fda.gov/media/119267/download`) returned a bot-protection page to every automated download, so the three FDA items are paraphrases from my knowledge of the guidance, carry no section or question number, and say on screen "Paraphrase. Exact wording not checked in this build".

## Needs user

1. **Approve or edit the storyboard** in `docs/WALKTHROUGH.md` (built already; changing it means editing scenes and re-running `pnpm measure`).
2. **Approve the regulation excerpts** above. In particular: check the three FDA paraphrases against the guidance PDF yourself, or tell me to drop them. PIC/S marks its guide "Reproduction prohibited for commercial purposes", so I used paraphrases with one short fragment each.
3. **Production URL.** `src/lib/site.ts` uses the placeholder `https://integritydesk.pages.dev` for canonical links, the sitemap and robots.txt.
4. **Phase 7 (hosting) not started**, as instructed: no `wrangler.toml`, no deploy script, no Cloudflare login. When you want it I will add them and print the exact commands first.
5. **Git.** Nothing was committed. There is no git repository in this folder yet.
6. **CI** (`.github/workflows/ci.yml`) is written but has never run on GitHub.
7. **Design system requests** in `docs/DESIGN_SYSTEM_REQUESTS.md`, including the light-theme contrast bug, for you to port upstream.
8. Known limits I chose to accept: the CSP is set per page path, so an unknown URL that Cloudflare answers with `404.html` gets the security headers but no CSP; on phones the landing header shows About me but not Sign in (Sign in is in the footer); the swim-lane markers are mouse shortcuts, with the list view and raw rows as the keyboard path.
