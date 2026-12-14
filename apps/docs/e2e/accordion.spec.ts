import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { SURFACES, THEMES } from "./pages";

const component = "/docs/components/accordion";

test.describe("Accordion without JavaScript", () => {
  test.use({ javaScriptEnabled: false, reducedMotion: "reduce" });

  test("Space and Enter toggle a single group and keep focus on its summary", async ({ page }) => {
    await page.goto(component);
    const first = page.locator("summary", { hasText: "How do I install it?" });
    const second = page.locator("summary", { hasText: "What is the license?" });
    const license = page.getByText("PlopUI uses the MIT License.", { exact: true });

    await first.focus();
    await page.keyboard.press("Tab");
    await expect(second).toBeFocused();
    await page.keyboard.press("Space");
    await expect(second).toBeFocused();
    await expect(license).toBeVisible();
    await expect(first.locator("..")).not.toHaveAttribute("open");
    await page.keyboard.press("Enter");
    await expect(license).toBeHidden();
    await expect(second).toBeFocused();
  });

  test("the docs FAQ can reveal two answers together", async ({ page }) => {
    await page.goto("/docs/what-is-plopui");
    const faq = page.getByRole("region", { name: "Questions" });
    await faq.locator("summary", { hasText: "Is PlopUI free?" }).click();
    await faq.locator("summary", { hasText: "Do I need Next.js?" }).click();
    await expect(faq.locator("details[open]")).toHaveCount(2);
  });

  test("a browser text match reveals the folded panel containing it", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "Chromium supports revealing details ancestors for text fragments");
    await page.goto(`${component}#:~:text=PlopUI%20uses%20the%20MIT%20License`);
    await expect(page.getByText("PlopUI uses the MIT License.", { exact: true })).toBeVisible();
    await expect(page.locator("summary", { hasText: "How do I install it?" }).locator("..")).not.toHaveAttribute("open");
  });
});

test("opening transitions the panel height only when motion is enabled and the browser supports it", async ({ page }) => {
  await page.goto(component);
  const details = page.locator("details[data-plop-accordion-item='license']");
  const supported = await page.evaluate(() => CSS.supports("interpolate-size: allow-keywords") && CSS.supports("selector(::details-content)"));
  const transition = () => details.evaluate((item) => getComputedStyle(item, "::details-content").transitionDuration);

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await details.locator("summary").click();
  await expect(details).toHaveAttribute("open");
  if (supported) expect(await transition()).not.toBe("0s");
  await page.emulateMedia({ reducedMotion: "reduce" });
  if (supported) expect(await transition()).toBe("0s");
  const chevronDuration = await details.locator("svg").evaluate((icon) => getComputedStyle(icon).transitionDuration);
  expect(Number.parseFloat(chevronDuration)).toBeLessThan(0.001);
});

for (const surface of SURFACES) for (const theme of THEMES) {
  test(`accordion axe on ${surface} ${theme}`, async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "desktop covers the surface matrix");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(component);
    await page.locator("[data-plop-filters]").first().evaluate((provider, settings) => {
      provider.dataset.plopSurface = settings.surface;
      provider.dataset.plopTheme = settings.theme;
    }, { surface, theme });
    const results = await new AxeBuilder({ page }).include("[data-plop-accordion]").withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations).toEqual([]);
  });
}
