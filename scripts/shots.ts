/* Dev helper: screenshots of routes against the static build. Usage:
 *   pnpm serve &   then   node scripts/shots.ts /app/ /app/exceptions/ ...
 * Env: WIDTHS=1440,390  THEMES=light,dark  OUT=artifacts/shots  FULL=1 */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const base = process.env.BASE ?? "http://localhost:3141";
const widths = (process.env.WIDTHS ?? "1440,390").split(",").map(Number);
const themes = (process.env.THEMES ?? "light").split(",");
const out = process.env.OUT ?? "artifacts/shots";
const routes = process.argv.slice(2);
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
for (const theme of themes) {
  for (const w of widths) {
    const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, colorScheme: theme === "dark" ? "dark" : "light", deviceScaleFactor: 1, reducedMotion: process.env.REDUCED ? "reduce" : "no-preference" });
    const page = await ctx.newPage();
    page.on("console", (m) => m.type() === "error" && console.log(`console error on ${page.url()}: ${m.text()}`));
    page.on("pageerror", (e) => console.log(`page error on ${page.url()}: ${e.message}`));
    for (const r of routes) {
      await page.goto(base + r, { waitUntil: "networkidle" });
      await page.waitForTimeout(Number(process.env.WAIT ?? 300));
      const name = `${r.replace(/\//g, "_").replace(/^_|_$/g, "") || "home"}-${w}-${theme}.png`;
      await page.screenshot({ path: `${out}/${name}`, fullPage: !!process.env.FULL });
      const sw = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (sw > 0) console.log(`horizontal overflow ${sw}px on ${r} at ${w}`);
      console.log(`${out}/${name}`);
    }
    await ctx.close();
  }
}
await browser.close();
