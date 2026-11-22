import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

test.describe("workspace interactions", () => {
  test.skip(({ isMobile }) => isMobile, "keyboard and wide-layout flows run on tablet and desktop");

  test("queue filters and J/K selection", async ({ page }) => {
    await page.goto("/app/exceptions/");
    const count = page.locator("p[aria-live]");
    await expect(count).toContainText("28 flags");
    await page.getByLabel("Pattern").selectOption("shared-login");
    await expect(count).toContainText("4 flags");
    await page.getByLabel("Pattern").selectOption("all");
    await page.locator("body").click({ position: { x: 5, y: 5 } });
    await page.keyboard.press("j");
    await expect(page.locator('tr[data-flag="FLG-0407"]')).toHaveClass(/shadow/);
    await page.keyboard.press("k");
    await expect(page.locator('tr[data-flag="FLG-0412"]')).toHaveClass(/shadow/);
  });

  test("sign a decision, then verify the chain and catch a tamper", async ({ page }) => {
    await page.goto("/app/exceptions/FLG-0412/");
    await page.getByRole("button", { name: "Sign decision" }).click();
    await expect(page.getByText("Choose Confirm, Dismiss or Escalate.")).toBeVisible();
    await page.getByRole("button", { name: "Confirm", exact: true }).click();
    await page.getByRole("button", { name: "Sign decision" }).click();
    await expect(page.getByText(/Enter a reason of at least 5 characters/)).toBeVisible();
    await page.getByLabel("Reason (required)").fill("Trial injections before the official run.");
    await page.getByRole("button", { name: "Sign decision" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByText("Sofia Marchetti")).toBeVisible();
    await dialog.getByRole("button", { name: "Sign", exact: true }).click();
    await expect(dialog.getByText("Enter your password to sign.", { exact: false })).toBeVisible();
    await dialog.getByLabel("Password").fill("demo");
    await dialog.getByRole("button", { name: "Sign", exact: true }).click();
    await expect(dialog.getByText("Signed and added to the audit log")).toBeVisible({ timeout: 5000 });
    await dialog.getByRole("button", { name: "Done" }).click();
    await expect(page.getByText("Decision signed")).toBeVisible();

    await page.getByRole("link", { name: "Audit log" }).first().click();
    await expect(page.getByRole("heading", { name: "Chain of 21 records" })).toBeVisible();
    await page.getByRole("button", { name: "Verify chain" }).click();
    await expect(page.getByText("Chain intact")).toBeVisible({ timeout: 10_000 });
    await page.getByText("Simulate a silent edit to record 7").click();
    await page.getByRole("button", { name: "Verify chain" }).click();
    await expect(page.getByText("Chain broken at record 7")).toBeVisible({ timeout: 10_000 });
  });

  test("citation opens the exact excerpt with an existence check", async ({ page }) => {
    await page.goto("/app/cases/CASE-031/");
    await page.getByRole("button", { name: /211\.194\(a\).*existence checked/ }).first().click();
    const dialog = page.getByRole("dialog", { name: "Citation" });
    await expect(dialog.getByText("Laboratory records shall include complete data")).toBeVisible();
    await expect(dialog.getByText("Existence checked").first()).toBeVisible();
    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(dialog).toBeHidden();
  });

  test("keyword search is live and other modes are labelled simulated", async ({ page }) => {
    await page.goto("/app/regulations/");
    await page.getByRole("tab", { name: "Keyword" }).click();
    await page.getByRole("searchbox", { name: "Search the regulation corpus" }).fill("signature");
    await expect(page.getByText("Signature manifestations")).toBeVisible();
    await page.getByRole("tab", { name: "Vector" }).click();
    await expect(page.getByText("No precomputed results for this query")).toBeVisible();
  });
});

/** Serves pages with the exact CSP that scripts/csp.mjs wrote for them and checks nothing is blocked. */
test("pages work under their generated Content-Security-Policy", async ({ page }) => {
  const headers = readFileSync("out/_headers", "utf8");
  // upgrade-insecure-requests is dropped here only because the test server is plain http on localhost.
  const cspFor = (path: string) =>
    headers
      .split("\n\n")
      .find((b) => b.startsWith(`${path}\n`))
      ?.split("Content-Security-Policy: ")[1]
      ?.trim()
      .replace("; upgrade-insecure-requests", "");
  const violations: string[] = [];
  page.on("console", (m) => /Content Security Policy|Refused to/i.test(m.text()) && violations.push(m.text()));
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    const res = await route.fetch();
    const csp = route.request().resourceType() === "document" ? cspFor(url.pathname) : undefined;
    await route.fulfill({ response: res, headers: { ...res.headers(), ...(csp ? { "content-security-policy": csp } : {}) } });
  });
  for (const path of ["/", "/app/audit/", "/app/exceptions/FLG-0412/"]) {
    expect(cspFor(path), `CSP for ${path}`).toBeTruthy();
    await page.goto(path, { waitUntil: "networkidle" });
  }
  await page.goto("/app/audit/");
  await page.getByRole("button", { name: "Verify chain" }).click();
  await expect(page.getByText("Chain intact")).toBeVisible({ timeout: 10_000 });
  expect(violations).toEqual([]);
});
