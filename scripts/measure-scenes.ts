/* Measures walkthrough cursor targets from the real rendered elements and writes
 * src/components/walkthrough/targets.ts. Needs `pnpm dev` running (port 3140). */
import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";

const base = process.env.BASE ?? "http://localhost:3140";
const jobs: { key: string; i: number; t: number; sel: string }[] = [
  { key: "queueTop", i: 0, t: 6000, sel: '[data-flag="FLG-0412"] td:nth-child(2), [data-flag="FLG-0412"] > div' },
  { key: "clockNote", i: 1, t: 9000, sel: '[data-demo="clock-note"]' },
  { key: "confirm", i: 3, t: 600, sel: '[data-demo="decision-confirmed"]' },
  { key: "signDecision", i: 3, t: 3000, sel: '[data-demo="sign-decision"]' },
  { key: "signSubmit", i: 3, t: 4900, sel: '[data-demo="sign-submit"]' },
  { key: "cite", i: 5, t: 900, sel: '[data-demo="cite-cfr211-194a"]' },
  { key: "approve", i: 5, t: 4700, sel: '[data-demo="approve"]' },
  { key: "verify", i: 6, t: 250, sel: '[data-demo="verify"]' },
  { key: "tamper", i: 6, t: 3000, sel: '[data-demo="tamper"] > span:first-child' },
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1300, height: 900 } });
const out: Record<string, Record<string, { x: number; y: number }>> = { desktop: {}, compact: {} };
for (const compact of [false, true]) {
  for (const j of jobs) {
    await page.goto(`${base}/dev/scene/?i=${j.i}&t=${j.t}&compact=${compact ? 1 : 0}`, { waitUntil: "networkidle" });
    await page.waitForSelector('[data-scene-root][data-ready="1"]');
    const p = await page.evaluate((sel) => {
      const root = document.querySelector("[data-scene-root]")!.getBoundingClientRect();
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.left + r.width / 2 - root.left - 1), y: Math.round(r.top + r.height / 2 - root.top - 1) };
    }, j.sel);
    if (!p) throw new Error(`Target ${j.key} not found (${compact ? "compact" : "desktop"})`);
    out[compact ? "compact" : "desktop"]![j.key] = p;
  }
}
await browser.close();

const file = new URL("../src/components/walkthrough/targets.ts", import.meta.url);
const src = readFileSync(file, "utf8");
const fmt = (o: Record<string, { x: number; y: number }>) => Object.entries(o).map(([k, v]) => `    ${k}: { x: ${v.x}, y: ${v.y} },`).join("\n");
const body = `export const TARGETS: Record<"desktop" | "compact", Record<TargetKey, Point>> = {\n  desktop: {\n${fmt(out.desktop!)}\n  },\n  compact: {\n${fmt(out.compact!)}\n  },\n};\n`;
writeFileSync(file, src.replace(/export const TARGETS[\s\S]*$/, body));
console.log(JSON.stringify(out));
