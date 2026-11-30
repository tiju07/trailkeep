# TrailKeep

[![Live demo: trailkeep.pages.dev](https://img.shields.io/badge/live_demo-trailkeep.pages.dev-2563eb?style=for-the-badge&logo=cloudflarepages&logoColor=white)](https://trailkeep.pages.dev)

Audit-trail review by exception for pharmaceutical quality control labs. A static, frontend-only demo: an animated product walkthrough on the landing page and a read-only Explore workspace, both running on simulated data in the browser.

![The TrailKeep review queue: risk-ranked audit-trail flags](docs/screenshots/queue-desktop-light.png)

<sub>Screenshots show the static demo build, with simulated data.</sub>

**[Live demo](https://trailkeep.pages.dev):** a static build on Cloudflare Pages.

<table>
<tr>
<td><img src="docs/screenshots/queue-iphone-dark.png" alt="The review queue on a phone, dark theme" width="260"></td>
<td><img src="docs/screenshots/overview-desktop-light.png" alt="The workspace overview on desktop" width="520"></td>
</tr>
</table>

> Simulated data. Northgate Labs Unit 3, its people, instruments, batches and records are fictional. This is a demonstration of Part 11 style controls, not a validated system, and not for GxP use. Sign-ups and sign-ins are closed.

## What it shows

- **Review by exception.** A risk-ranked queue of about 40 flags from four fictional systems (two chromatography data systems with different export formats, a LIMS and an HPLC instrument log).
- **One timeline across systems.** Swim lanes on one time axis. HPLC-07's clock runs 3 minutes behind; the offset is estimated from paired injection events and shown with a confidence level.
- **Explainable flags.** Each flag lists the rules that fired with their evidence, and how much of the score came from rules versus the (simulated) model.
- **E-signed decisions.** Confirm, dismiss or escalate with a required reason and a signature dialog showing printed name, date and time, and meaning.
- **Investigation agent.** A stored agent run for one case: evidence, hypotheses with supporting and contradicting evidence, citations with an existence check, a draft report and CAPA, and a QA approval gate. The agent is read-and-draft only.
- **Tamper-evident audit log.** A real SHA-256 hash chain over canonical JSON, computed with Web Crypto in the browser. "Verify chain" recomputes every hash; a silent edit breaks the chain at that record.
- **Inspection readiness.** A gap report between regulator themes and 12 synthetic SOPs, and mock inspector questions.

## Run it

```bash
pnpm install
pnpm dev          # http://localhost:3140
pnpm build        # static export to out/, then writes out/_headers with per-page CSP
pnpm serve        # serves out/ on http://localhost:3141
```

Checks:

```bash
pnpm lint
pnpm typecheck
pnpm test         # Vitest: fixture schema checks, hash chain and tamper tests, derived logic
pnpm e2e          # Playwright on iPhone 13, Pixel 7, iPad and 1440 px desktop, with axe (needs pnpm build)
pnpm dlx @lhci/cli@0.16.1 autorun   # Lighthouse mobile budgets on / and a flag page
```

Maintenance scripts:

- `pnpm seal` recomputes the stored hashes in `src/fixtures/audit-log.ts` after a record is edited.
- `pnpm measure` (with `pnpm dev` running) re-measures walkthrough cursor targets from the real elements.
- `pnpm og` (with `pnpm serve` running) renders `public/og.png` from the `/og/` layout.
- `node scripts/scene-frames.ts 3:5000` (with `pnpm dev`) saves a frame of scene 4 at 5 s; `COMPACT=1` for the phone layout.

## How the demo is built

- **Next.js 16 static export** (`output: "export"`, trailing slashes, no server code). React 19, TypeScript strict, Tailwind CSS v4.
- **Foundry design system**, vendored in `src/design-system/` (see `docs/DESIGN.md`). Local additions and fixes are listed in `docs/DESIGN_SYSTEM_REQUESTS.md`.
- **Typed fixtures** in `src/fixtures/` and pure functions in `src/lib/derive.ts` (risk score, clock alignment, filters, citation check). In-memory demo state lives in `src/lib/store.ts` and resets on reload; only the theme choice is stored.
- **Screens** in `src/components/screens/`. The presentational pieces in `screens/parts/` are reused by the walkthrough scenes in `src/components/walkthrough/scenes.tsx`, so the demo always matches the product.
- **Walkthrough**: 8 scenes, 59 seconds, a real phone layout, reduced-motion support. Storyboard in `docs/WALKTHROUGH.md`.
- **Regulation excerpts** are short verbatim quotes checked against the public source, or labelled paraphrases. The list and sources are in `docs/CHECKPOINTS.md`.
- **Security headers**: `public/_headers` plus `scripts/csp.mjs`, which hashes every inline script into a per-page Content-Security-Policy with no `unsafe-inline` for scripts.

## How the full system is designed

FastAPI ingestion into a common event model, rules and anomaly scores, PostgreSQL with a hash-chained log, a LangGraph investigation agent with a GraphRAG knowledge base (pgvector and a graph), and an on-premises model served by vLLM on Kubernetes. None of that runs here.

## Credits

Built by Tiju Lukose ([About me](https://tiju-lukose.pages.dev/)). Design system: Foundry. Icons: Lucide. Fonts: Geist and Geist Mono, self-hosted.

## Deploy (Cloudflare Pages)

Deployed at [trailkeep.pages.dev](https://trailkeep.pages.dev). The Pages project is connected to
this repository, so every push to `main` builds and deploys. Settings: build command `pnpm build`,
output directory `out`, variables `NODE_VERSION=24` and `PNPM_VERSION=12.14.0`.
