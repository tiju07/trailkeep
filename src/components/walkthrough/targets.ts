/* Cursor targets for the walkthrough, in design pixels inside the window content.
 * Measured from the real elements by scripts/measure-scenes.ts (run against `pnpm dev`). Do not hand-edit. */

export type TargetKey = "clockNote" | "queueTop" | "confirm" | "signDecision" | "signSubmit" | "cite" | "approve" | "verify" | "tamper";
type Point = { x: number; y: number };

export const TARGETS: Record<"desktop" | "compact", Record<TargetKey, Point>> = {
  desktop: {
    queueTop: { x: 522, y: 290 },
    clockNote: { x: 667, y: 215 },
    confirm: { x: 807, y: 147 },
    signDecision: { x: 918, y: 306 },
    signSubmit: { x: 845, y: 545 },
    cite: { x: 696, y: 93 },
    approve: { x: 448, y: 479 },
    verify: { x: 1014, y: 103 },
    tamper: { x: 783, y: 103 },
  },
  compact: {
    queueTop: { x: 209, y: 368 },
    clockNote: { x: 209, y: 180 },
    confirm: { x: 88, y: 379 },
    signDecision: { x: 209, y: 538 },
    signSubmit: { x: 366, y: 619 },
    cite: { x: 143, y: 122 },
    approve: { x: 209, y: 321 },
    verify: { x: 280, y: 131 },
    tamper: { x: 49, y: 131 },
  },
};
