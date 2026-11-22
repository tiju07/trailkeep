import { expect, test } from "@playwright/test";

const TITLES = ["Review by exception", "See all systems at once", "Explained, not a black box", "Sign the decision", "The investigation agent", "Every citation is checked", "Tamper-evident audit trail", "Be ready for inspection"];

test("walkthrough autoplays and steps through every scene", async ({ page }) => {
  await page.goto("/");
  const region = page.getByRole("region", { name: "Product walkthrough" });
  await region.scrollIntoViewIfNeeded();
  await expect(region.getByRole("button", { name: "Pause walkthrough" })).toBeVisible({ timeout: 10_000 });
  await region.getByRole("button", { name: "Pause walkthrough" }).click();
  await region.getByRole("button", { name: "Restart walkthrough" }).click();
  await region.getByRole("button", { name: "Pause walkthrough" }).click();
  for (let i = 0; i < TITLES.length; i++) {
    await expect(region.getByText(`Step ${i + 1} of ${TITLES.length}`)).toBeVisible();
    await expect(region.locator("p", { hasText: TITLES[i]! }).first()).toBeVisible();
    if (i < TITLES.length - 1) await region.getByRole("button", { name: "Next step" }).click();
  }
  await expect(region.getByRole("button", { name: "Next step" })).toBeDisabled();
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("does not autoplay and offers previous and next", async ({ page }) => {
    await page.goto("/");
    const region = page.getByRole("region", { name: "Product walkthrough" });
    await region.scrollIntoViewIfNeeded();
    await expect(region.getByText("Step 1 of 8")).toBeVisible();
    await expect(region.getByRole("button", { name: /Play walkthrough|Pause walkthrough/ })).toHaveCount(0);
    await page.waitForTimeout(1500);
    await expect(region.getByText("Step 1 of 8")).toBeVisible();
    await region.getByRole("button", { name: "Next step" }).click();
    await expect(region.getByText("Step 2 of 8")).toBeVisible();
  });
});

test("walkthrough scene screenshots", async ({ page }, info) => {
  test.skip(!["iphone-13", "desktop-1440"].includes(info.project.name), "phone and desktop only");
  for (const theme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    await page.goto("/");
    // The sticky site header would sit on top of the element screenshot; hide it for the capture only.
    await page.addStyleTag({ content: "header.sticky{visibility:hidden}" });
    const region = page.getByRole("region", { name: "Product walkthrough" });
    await region.scrollIntoViewIfNeeded();
    for (let i = 0; i < TITLES.length; i++) {
      await expect(region.getByText(`Step ${i + 1} of 8`)).toBeVisible();
      await page.waitForTimeout(150);
      await region.screenshot({ path: `artifacts/e2e/${info.project.name}/walkthrough-${i + 1}-${theme}.png` });
      if (i < TITLES.length - 1) await region.getByRole("button", { name: "Next step" }).click();
    }
  }
});
