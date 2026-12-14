import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { SURFACES, THEMES } from "./pages";

const component = "/docs/components/dialog";

test("the modal focuses its contents, keeps the page inert, and returns focus", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(component);
  const trigger = page.getByRole("button", { name: "Open sketch details" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Sketch details" });
  const close = dialog.getByRole("button", { name: "Close" });
  await expect(close).toBeFocused();
  await expect(dialog).toHaveAccessibleDescription(/drawn in pencil/);
  expect(await dialog.evaluate((el) => el.matches(":modal"))).toBe(true);
  const backdrop = await dialog.evaluate((el) => getComputedStyle(el, "::backdrop").backgroundColor);
  expect(backdrop).not.toBe("rgba(0, 0, 0, 0)");

  const inertTrigger = page.locator("button[aria-haspopup='dialog']").filter({ hasText: "Open sketch details" });
  // Native modal inertness prevents even a programmatic attempt to focus the trigger.
  await inertTrigger.evaluate((el) => el.focus());
  await expect(close).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(dialog).toBeHidden();
});

test("full motion moves the paper and reduced motion uses an opacity-only fade", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(component);
  const button = page.getByRole("button", { name: "Open sketch details" });
  const dialog = page.getByRole("dialog", { name: "Sketch details" });
  await button.click();
  await expect(dialog).toHaveCSS("animation-name", /paper-slap/);
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toBeHidden();

  await page.emulateMedia({ reducedMotion: "reduce" });
  await button.click();
  await expect(dialog).toHaveCSS("animation-name", /fade-in/);
  await expect(dialog).toHaveCSS("transform", "none");
});

test.describe("dialog contrast", () => {
  test.skip(({ browserName, isMobile }) => browserName !== "chromium" || isMobile, "desktop Chromium covers the surface matrix");
  test.use({ reducedMotion: "reduce" });

  for (const surface of SURFACES) for (const theme of THEMES) {
    test(`${surface} ${theme}`, async ({ page }) => {
      await page.goto(component);
      await page.getByRole("button", { name: "Try confirmation" }).click();
      await page.locator("[data-plop-filters]").first().evaluate((provider, settings) => {
        provider.dataset.plopSurface = settings.surface;
        provider.dataset.plopTheme = settings.theme;
      }, { surface, theme });
      await expect(page.getByRole("alertdialog", { name: "Delete this sketch?" })).toBeVisible();
      const result = await new AxeBuilder({ page }).include("dialog[open]").withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      expect(result.violations).toEqual([]);
    });
  }
});
