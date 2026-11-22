/* Frame-by-frame screenshots of walkthrough scenes from the dev preview (needs `pnpm dev`).
 * Usage: node scripts/scene-frames.ts "0:1000,6000" "3:5000" ...   Env: COMPACT=1 THEME=dark OUT=artifacts/frames */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const base = process.env.BASE ?? "http://localhost:3140";
const out = process.env.OUT ?? "artifacts/frames";
const compact = process.env.COMPACT === "1";
const theme = process.env.THEME ?? "light";
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 800 }, colorScheme: theme === "dark" ? "dark" : "light" });
for (const spec of process.argv.slice(2)) {
  const [i, ts] = spec.split(":");
  for (const t of (ts ?? "0").split(",")) {
    await page.goto(`${base}/dev/scene/?i=${i}&t=${t}&compact=${compact ? 1 : 0}`, { waitUntil: "networkidle" });
    await page.waitForSelector('[data-scene-root][data-ready="1"]');
    const path = `${out}/s${Number(i) + 1}-t${t}-${compact ? "phone" : "desktop"}-${theme}.png`;
    await page.locator("[data-scene-root]").screenshot({ path });
    console.log(path);
  }
}
await browser.close();
