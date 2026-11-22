/* Renders public/og.png (1200 x 630) from the /og/ layout. Run after `pnpm build` with `pnpm serve` on port 3141:
 *   node scripts/og.ts */
import { chromium } from "@playwright/test";

const base = process.env.BASE ?? "http://localhost:3141";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: "light", deviceScaleFactor: 1 });
await page.goto(`${base}/og/`, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.locator("main").screenshot({ path: "public/og.png" });
await browser.close();
console.log("Wrote public/og.png");
