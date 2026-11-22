import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

export const ABOUT_ME = "https://tiju-lukose.pages.dev/";

export const ROUTES = [
  "/",
  "/app/",
  "/app/exceptions/",
  "/app/exceptions/FLG-0412/",
  "/app/exceptions/FLG-0380/",
  "/app/cases/",
  "/app/cases/CASE-031/",
  "/app/cases/CASE-024/",
  "/app/regulations/",
  "/app/readiness/",
  "/app/audit/",
  "/login/",
  "/signup/",
];

/** Collects console errors, page errors and any request that leaves the site. */
export function watch(page: Page) {
  const errors: string[] = [];
  const external: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => {
    const u = new URL(r.url());
    if (!["localhost", "127.0.0.1"].includes(u.hostname) && u.protocol !== "data:") external.push(r.url());
  });
  return { errors, external };
}

/** Waits for finite CSS animations (hero rise-in, fades) so contrast is measured at rest. */
export async function settle(page: Page) {
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => undefined))));
}

export async function axeSerious(page: Page) {
  await settle(page);
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  return r.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`);
}

export async function noHorizontalScroll(page: Page) {
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(over, "horizontal page overflow in px").toBeLessThanOrEqual(0);
}

export const slug = (r: string) => r.replace(/\//g, "_").replace(/^_|_$/g, "") || "home";
