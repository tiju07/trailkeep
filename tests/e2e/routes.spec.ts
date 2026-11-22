import { expect, test } from "@playwright/test";
import { ABOUT_ME, ROUTES, axeSerious, noHorizontalScroll, slug, watch } from "./helpers";

for (const theme of ["light", "dark"] as const) {
  test.describe(`${theme} theme`, () => {
    test.use({ colorScheme: theme });
    for (const route of ROUTES) {
      test(`${route} renders cleanly`, async ({ page }, info) => {
        const w = watch(page);
        await page.goto(route, { waitUntil: "networkidle" });
        await expect(page.locator("h1")).toHaveCount(1);
        await expect(page.locator("main#main, main#app-main")).toBeVisible();

        const about = page.getByRole("link", { name: /^About me/ });
        expect(await about.count(), "About me links").toBeGreaterThan(0);
        for (const a of await about.all()) {
          await expect(a).toHaveAttribute("href", ABOUT_ME);
          await expect(a).toHaveAttribute("target", "_blank");
          await expect(a).toHaveAttribute("rel", "noopener noreferrer");
        }

        await noHorizontalScroll(page);
        expect(await axeSerious(page), "serious or critical axe violations").toEqual([]);
        await page.screenshot({ path: `artifacts/e2e/${info.project.name}/${slug(route)}-${theme}.png`, fullPage: true });
        expect(w.errors, "console errors").toEqual([]);
        expect(w.external, "requests that leave the site").toEqual([]);
      });
    }
  });
}

test("404 page is branded and links home and About me", async ({ page }) => {
  const res = await page.goto("/this-page-does-not-exist/");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page is not in the record.");
  await expect(page.getByRole("link", { name: "Back to home" })).toHaveAttribute("href", "/");
  await expect(page.locator("main").getByRole("link", { name: "About me" })).toHaveAttribute("href", ABOUT_ME);
});

for (const route of ["/login/", "/signup/"]) {
  test(`${route} is closed`, async ({ page }) => {
    await page.goto(route);
    await expect(page.locator("main").getByText("Sign-ups and sign-ins are closed.", { exact: false })).toBeVisible();
    for (const input of await page.locator("main input").all()) await expect(input).toBeDisabled();
    await expect(page.locator("main button")).toBeDisabled();
  });
}

test("theme toggle switches and persists without a flash", async ({ page }) => {
  // Wait for hydration: a click before React attaches its handler would do nothing.
  await page.goto("/", { waitUntil: "networkidle" });
  const html = page.locator("html");
  const before = (await html.getAttribute("data-theme")) ?? "light";
  await page.getByRole("button", { name: /Switch to (dark|light) theme/ }).first().click();
  const after = await html.getAttribute("data-theme");
  expect(after).not.toBe(before);
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", after ?? "");
});
