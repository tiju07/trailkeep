# Design system requests

Things the Foundry design system lacked or got wrong while building IntegrityDesk. Each one is fixed locally in this project. The vendored copy in `src/design-system/` is unchanged and byte-identical to `~/Desktop/PlayingAround/design-system/src/`; nothing upstream was edited.

## Bugs

1. **Light-theme status colours fail WCAG AA on their own soft backgrounds.** axe measured 4.19 to 4.49:1 for 11 to 12 px text in `Badge` and `StatusPill` (success `#0b7d55`, warning `#a8590a`, info `#1d6fd8`, danger `#c62828` on their `-soft` fills, and lower on an `accent-soft` selected row).
   - Local fix: `src/app/globals.css` overrides the four light values (`#08704c`, `#8f4c08`, `#1a5fbd`, `#b02222`). Same hues, 5:1 or better. Dark theme untouched.
   - Upstream: change the light values in `tokens.css`.

2. **`Table` scroll container is not keyboard reachable.** `Table` wraps the table in `overflow-x-auto` without `tabIndex`, so axe reports `scrollable-region-focusable` whenever a table overflows on a phone.
   - Local fix: tables hide secondary columns at narrow container widths so they never overflow. Other scroll areas (architecture diagram, graph view, raw rows) set `tabIndex={0}`, `role="region"` and a label.
   - Upstream: give `Table` an optional `label` prop and make the wrapper a focusable, labelled region.

3. **`AppShell` always renders `<main>`.** Inside the walkthrough this creates a second `main` on the landing page. It is inside an `aria-hidden`, `inert` region, so axe does not flag it, but it is not valid HTML to have two visible `main` elements.
   - Upstream: render a `div` when `compact` or when a new `asMain={false}` prop is set, and use it in demos.

4. **`Walkthrough` reserved height.** The component cannot be lazy-loaded without a hand-made placeholder of the right size.
   - Local fix: `src/components/walkthrough/LazyWalkthrough.tsx` reserves the window aspect ratio plus the controls. Lighthouse CLS is 0.
   - Upstream: export a `WalkthroughPlaceholder` with the same sizing rules.

## Missing pieces

5. **`SiteNav` has no slot for a quiet secondary link** (the brief needs "Sign in"). Local copy: `src/components/site/SiteHeader.tsx`. Upstream: add `secondary?: SiteLink` to `SiteNav`.

6. **`AppShell` navigation is buttons, not links.** `NavItem.href` exists but is ignored. Real routes need links for middle-click, the back button and screen readers. Local copy: `src/components/app/WorkspaceShell.tsx` (same look, links, a phone menu). Upstream: render `<a href>` when `href` is set.

7. **No native `Select`.** Local: `Select` in `src/components/app/ui.tsx` (styled native `<select>`).

8. **No dialog.** Local: native `<dialog>` with `showModal()` in `src/components/screens/Signature.tsx` and `CaseView.tsx`. Upstream: a `Dialog` primitive with title, focus handling and the Foundry overlay.

9. **No switch.** Local: checkbox with `role="switch"` in `src/components/screens/AuditLog.tsx`.

10. **Product pieces that could become generic:** `RiskMeter` (a split bar for two contributions), `Panel` (card with a header row and action), `SimulatedNote` and `SyntheticBadge` (every static demo needs them). All in `src/components/app/ui.tsx`.

11. **Walkthrough testing aid.** A dev-only scene preview (`src/app/dev/scene/page.dev.tsx`) renders any scene at any `t` so cursor targets can be measured from real elements (`scripts/measure-scenes.ts`). This pattern would help every project; it could ship with the design system preview.
