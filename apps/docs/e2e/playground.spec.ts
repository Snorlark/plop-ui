import { expect, test, type Page } from "@playwright/test";

/** The Playground's sticker board: undo, layout, the editor, placement, every component. */

const board = (page: Page) => page.getByRole("application", { name: /Sticker board/ });
const count = async (page: Page) => Number((await board(page).getAttribute("aria-label"))!.match(/(\d+) sticker/)![1]);

async function fresh(page: Page) {
  await page.goto("/playground?tool=board");
  await page.evaluate(() => localStorage.removeItem("plop-board-v1"));
  await page.reload();
  await expect(board(page)).toBeVisible();
}

test.describe("sticker board", () => {
  test.skip(({ isMobile }) => isMobile, "desktop covers the board; the phone sheet has its own test");

  test("undo and redo an added sticker", async ({ page }) => {
    await fresh(page);
    await page.getByRole("button", { name: "Add Button", exact: true }).click();
    await expect.poll(() => count(page)).toBe(1);
    await board(page).focus();
    await page.keyboard.press("ControlOrMeta+z");
    await expect.poll(() => count(page)).toBe(0);
    await page.keyboard.press("ControlOrMeta+Shift+z");
    await expect.poll(() => count(page)).toBe(1);
  });

  test("one drag is one undo step", async ({ page }) => {
    await fresh(page);
    await page.getByRole("button", { name: "Add Button", exact: true }).click();
    const sticker = board(page).locator("[data-sticker]").first();
    const before = await sticker.evaluate((el) => (el as HTMLElement).style.left);
    const b = (await sticker.boundingBox())!;
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await page.mouse.down();
    for (let i = 1; i <= 12; i++) await page.mouse.move(b.x + b.width / 2 + i * 10, b.y + b.height / 2);
    await page.mouse.up();
    expect(await sticker.evaluate((el) => (el as HTMLElement).style.left)).not.toBe(before);
    await board(page).focus();
    await page.keyboard.press("ControlOrMeta+z");
    await expect.poll(() => sticker.evaluate((el) => (el as HTMLElement).style.left)).toBe(before);
    await expect.poll(() => count(page)).toBe(1);
  });

  test("Clear prompts before changing the board and confirms as one undo step", async ({ page }) => {
    await fresh(page);
    await page.getByRole("button", { name: "Add Button", exact: true }).click();
    await page.getByRole("button", { name: "Add IconButton", exact: true }).click();
    await expect.poll(() => count(page)).toBe(2);

    const trigger = page.getByRole("button", { name: "Clear", exact: true });
    const confirmation = page.getByRole("alertdialog", { name: "Clear board?" });
    const undo = page.getByRole("button", { name: "Undo", exact: true });
    const cancel = confirmation.getByRole("button", { name: "Cancel" });
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(confirmation).toBeVisible();
    await expect(cancel).toBeFocused();
    await expect(confirmation).toHaveAccessibleDescription(/Undo/);
    await page.keyboard.press("ControlOrMeta+z");
    await page.keyboard.press("Escape");
    await expect(confirmation).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect.poll(() => count(page)).toBe(2);

    await trigger.click();
    await cancel.click();
    await expect(trigger).toBeFocused();
    await expect.poll(() => count(page)).toBe(2);

    await trigger.click();
    await confirmation.getByRole("button", { name: "Clear board" }).click();
    await expect(confirmation).toBeHidden();
    await expect.poll(() => count(page)).toBe(0);
    await expect(trigger).toBeDisabled();
    await expect(undo).toBeFocused();
    await expect(page.getByText("Board cleared. Undo brings it back.").first()).toBeVisible();
    await undo.click();
    await expect.poll(() => count(page)).toBe(2);
  });

  test("an old saved board still loads", async ({ page }) => {
    await page.goto("/playground?tool=board");
    await page.evaluate(() =>
      localStorage.setItem(
        "plop-board-v1",
        JSON.stringify({ paper: "kraft", items: [{ id: "s1", kind: "button", x: 50, y: 50, tilt: -2, scale: 1, z: 1, props: { label: "Old one", variant: "ink", mood: "none" } }] }),
      ),
    );
    await page.reload();
    await expect.poll(() => count(page)).toBe(1);
    await expect(board(page)).toContainText("Old one");
  });
});

test.describe("board-first layout", () => {
  test.skip(({ isMobile }) => isMobile, "sizes are set per test");

  for (const [w, h] of [[1280, 720], [375, 740]] as const) {
    test(`toolbar, board and tray fit one screen at ${w}×${h}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await fresh(page);
      // The page keeps its roomy title (Lark's call); scrolled to the toolbar, the whole tool fits.
      await page.getByRole("toolbar", { name: "Board tools" }).evaluate((el) => el.scrollIntoView({ block: "start" }));
      await page.waitForTimeout(300);
      const b = (await board(page).boundingBox())!;
      expect(b.y + b.height).toBeLessThanOrEqual(h);
      expect(b.height).toBeGreaterThan(h * 0.3);
      const tile = page.getByRole("button", { name: "Add Button", exact: true });
      const t = (await tile.boundingBox())!;
      expect(t.y + t.height).toBeLessThanOrEqual(h);
    });
  }

  test("stickers on the board are not tab stops", async ({ page }) => {
    await fresh(page);
    for (const name of ["Add Button", "Add Switch", "Add Checkbox"]) await page.getByRole("button", { name, exact: true }).click();
    await expect.poll(() => count(page)).toBe(3);
    await board(page).focus();
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => !!document.activeElement?.closest("[role=application]"))).toBe(false);
  });

  test("clicking a sticker selects it instead of using it", async ({ page }) => {
    await fresh(page);
    await page.getByRole("button", { name: "Add Switch", exact: true }).click();
    await board(page).focus();
    await page.keyboard.press("Escape");
    const sw = board(page).getByRole("switch", { includeHidden: true });
    const before = await sw.getAttribute("aria-checked");
    await board(page).locator("[data-sticker]").first().click();
    await expect(board(page)).toHaveAttribute("aria-label", /Switch.*selected/);
    expect(await sw.getAttribute("aria-checked")).toBe(before);
  });

  test("the radius slider rounds the board and its code", async ({ page, context, browserName }) => {
    test.skip(browserName !== "chromium", "reads the clipboard");
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await fresh(page);
    await page.getByRole("button", { name: "Add Button", exact: true }).click();
    // The rounded corners live on the sticker's paper layer, not on the <button> itself.
    const paper = board(page).locator("[data-sticker] [class*=Sticker_paper]").first();
    expect(await paper.evaluate((el) => getComputedStyle(el).borderTopLeftRadius)).not.toBe("0px");
    await page.getByRole("slider", { name: /Radius/ }).fill("0");
    await expect.poll(() => paper.evaluate((el) => getComputedStyle(el).borderTopLeftRadius)).toBe("0px");
    await page.getByRole("button", { name: "Copy board code" }).click();
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toMatch(/roundness=\{0\}/);
  });

  test("no Ride-along badge on the Playground", async ({ page }) => {
    await fresh(page);
    await expect(page.getByRole("button", { name: /New here\?/ })).toHaveCount(0);
  });
});

test.describe("editor beside the sticker", () => {
  test.skip(({ isMobile }) => isMobile, "sizes are set per test");
  const editor = (page: Page) => page.getByRole("dialog", { name: /Button|Switch/ });

  test("opens next to the selected sticker", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await fresh(page);
    await page.getByRole("button", { name: "Add Button", exact: true }).click();
    const s = (await board(page).locator("[data-sticker]").first().boundingBox())!;
    const e = (await editor(page).boundingBox())!;
    const overlaps = s.x < e.x + e.width && e.x < s.x + s.width && s.y < e.y + e.height && e.y < s.y + s.height;
    expect(overlaps).toBe(false);
    const beside = Math.abs(e.x - (s.x + s.width)) <= 40 || Math.abs(e.x + e.width - s.x) <= 40;
    expect(beside).toBe(true);
    expect(e.x).toBeGreaterThanOrEqual(0);
    expect(e.x + e.width).toBeLessThanOrEqual(1280);
  });

  test("stays inside the board near its edge", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await fresh(page);
    await page.getByRole("button", { name: "Add Button", exact: true }).click();
    await board(page).focus();
    for (let i = 0; i < 9; i++) await page.keyboard.press("Shift+ArrowRight");
    for (let i = 0; i < 9; i++) await page.keyboard.press("Shift+ArrowDown");
    await page.waitForTimeout(600);
    // Both boxes in one frame: focusing the board can start a smooth scroll.
    const [b, e] = (await page.evaluate(() =>
      ["[role=application]", "[role=dialog]"].map((sel) => document.querySelector(sel)!.getBoundingClientRect().toJSON() as DOMRect),
    )) as [DOMRect, DOMRect];
    expect(e.x).toBeGreaterThanOrEqual(b.x - 1);
    expect(e.y).toBeGreaterThanOrEqual(b.y - 1);
    expect(e.x + e.width).toBeLessThanOrEqual(b.x + b.width + 1);
    expect(e.y + e.height).toBeLessThanOrEqual(b.y + b.height + 1);
  });

  test("phones get a bottom sheet", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 740 });
    await fresh(page);
    await page.getByRole("button", { name: "Add Button", exact: true }).click();
    const sheet = editor(page);
    await expect(sheet).toBeVisible();
    const e = (await sheet.boundingBox())!;
    expect(e.y + e.height).toBeGreaterThan(740 - 4);
    expect(e.width).toBeGreaterThan(375 - 40);
  });

  test("typing in the editor doesn't drive the board", async ({ page }) => {
    await fresh(page);
    await page.getByRole("button", { name: "Add Button", exact: true }).click();
    const words = editor(page).getByLabel("Words");
    await words.fill("Post it");
    await words.press("Backspace");
    await words.press("ControlOrMeta+z");
    await expect.poll(() => count(page)).toBe(1);
    // The field's own undo differs per browser (WebKit undoes the whole fill); the board must show whatever it holds.
    const value = await words.inputValue();
    await expect(board(page).locator("[data-sticker]").first()).toContainText(value);
  });

  test("quotes and angle brackets in the words survive into the copied code", async ({ page }) => {
    await fresh(page);
    await page.getByRole("button", { name: "Add Button", exact: true }).click();
    const editor = page.getByRole("dialog", { name: "Button" });
    await editor.getByLabel("Words").fill('Say "hi" <3');
    await expect(board(page).locator("[data-sticker]").first()).toContainText('Say "hi" <3');
    await editor.locator("summary", { hasText: "Code" }).click();
    await expect(editor.locator("pre")).toContainText('{"Say \\"hi\\" <3"}');
  });
});

for (const [w, h] of [[1280, 720], [375, 740]] as const)
test(`new stickers don't land on each other at ${w}×${h}`, async ({ page, isMobile }) => {
  test.skip(isMobile, "sizes are set per test");
  await page.setViewportSize({ width: w, height: h });
  await fresh(page);
  for (const name of ["Add Button", "Add Button with Bix", "Add IconButton", "Add Switch", "Add Checkbox"]) {
    await page.getByRole("button", { name, exact: true }).click();
    await board(page).focus();
    await page.keyboard.press("Escape");
  }
  const boxes = await board(page).locator("[data-sticker] > *").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON() as DOMRect));
  expect(boxes).toHaveLength(5);
  for (let i = 0; i < boxes.length; i++)
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i]!, b = boxes[j]!;
      const w = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
      const h = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
      const smaller = Math.min(a.width * a.height, b.width * b.height);
      expect((w * h) / smaller, `stickers ${i} and ${j}`).toBeLessThanOrEqual(0.2);
    }
});

test.describe("every component", () => {
  test.skip(({ isMobile }) => isMobile, "desktop board");
  const SHELF: Record<string, string> = {
    Tooltip: "Actions", Menu: "Actions",
    StatusDot: "Status",
    TicketCard: "Cards", UnitCard: "Cards", StickyNote: "Cards",
    TextField: "Forms", TextArea: "Forms", SearchField: "Forms", RadioGroup: "Forms",
    Select: "Pickers", MultiSelect: "Pickers", Tabs: "Pickers", Pagination: "Pickers",
    Heading: "Words & doodles",
  };

  test("every component can go on the board, with its code", async ({ page, browserName }) => {
    test.slow(browserName === "webkit", "loops over many stickers: about 30s in WebKit on a Linux runner");
    await fresh(page);
    let n = 0;
    for (const [name, shelf] of Object.entries(SHELF)) {
      await page.getByRole("radio", { name: shelf, exact: true }).check();
      await page.getByRole("button", { name: `Add ${name}`, exact: true }).click();
      await expect.poll(() => count(page)).toBe(++n);
      const editor = page.getByRole("dialog", { name });
      await editor.locator("summary", { hasText: "Code" }).click();
      await expect(editor.locator("pre")).toContainText(`<${name}`);
      await editor.getByRole("button", { name: "Done" }).click();
    }
  });

  test("every visible word is editable", async ({ page, browserName }) => {
    test.slow(browserName === "webkit", "loops over many stickers: about 30s in WebKit on a Linux runner");
    await fresh(page);
    const cases: Array<[string, string, string, string]> = [
      ["Actions", "IconButton", "Label", "Start a doodle"],
      ["Status", "StatusTimeline", "Steps", "Draft, Done"],
      ["Cards", "TicketCard", "Title", "Sketch #77"],
      ["Pickers", "Select", "Label", "Pick a pen"],
      ["Actions", "Menu", "Items", "Rename, Share"],
    ];
    for (const [shelf, name, field, text] of cases) {
      await page.getByRole("radio", { name: shelf, exact: true }).check();
      await page.getByRole("button", { name: `Add ${name}`, exact: true }).click();
      const editor = page.getByRole("dialog", { name });
      await editor.getByLabel(field, { exact: true }).fill(text);
      const sticker = board(page).locator("[data-sticker]").last();
      if (name === "IconButton") await expect(sticker.locator(`[aria-label="${text}"]`)).toHaveCount(1);
      else if (name === "Menu") {
        // A closed menu shows only its button; its items are checked in the code below.
      }
      else await expect(sticker).toContainText(text.split(",")[0]!);
      if (name === "Menu") {
        await editor.locator("summary", { hasText: "Code" }).click();
        await expect(editor.locator("pre")).toContainText("Rename");
      }
      await editor.getByRole("button", { name: "Done" }).click();
    }
  });
});

test.describe("tray previews", () => {
  test.skip(({ isMobile }) => isMobile, "sizes are set per test");
  const SHELVES = ["Actions", "Status", "Cards", "Forms", "Pickers", "People", "Characters", "Words & doodles"];

  for (const [w, h, motion] of [[1280, 720, "no-preference"], [375, 740, "no-preference"], [1280, 720, "reduce"], [375, 740, "reduce"]] as const) {
    test(`every preview sits whole and centered in its tile at ${w}×${h}, ${motion} motion`, async ({ page }) => {
      // Reduced motion matters here: the site's rule gives everything a tiny transition, which once delayed the measurement.
      await page.emulateMedia({ reducedMotion: motion });
      await page.setViewportSize({ width: w, height: h });
      await fresh(page);
      await page.evaluate(() => document.fonts.ready);
      const problems: string[] = [];
      for (const shelf of SHELVES) {
        await page.getByRole("radio", { name: shelf, exact: true }).check();
        await page.waitForTimeout(100);
        const found = await page.locator("[data-tray] [role=listitem]").evaluateAll((tiles) =>
          tiles.flatMap((tile) => {
            const t = tile.getBoundingClientRect();
            const art = tile.querySelector("[data-kind]")!;
            const seen = [art, ...art.querySelectorAll("*")].filter((el) => {
              const r = el.getBoundingClientRect();
              const css = getComputedStyle(el);
              return r.width > 0 && r.height > 0 && css.visibility !== "hidden" && css.opacity !== "0";
            }).map((el) => el.getBoundingClientRect());
            const left = Math.min(...seen.map((r) => r.left));
            const right = Math.max(...seen.map((r) => r.right));
            const top = Math.min(...seen.map((r) => r.top));
            const bottom = Math.max(...seen.map((r) => r.bottom));
            const name = tile.querySelector(":scope > button")!.getAttribute("aria-label");
            const out: string[] = [];
            if (left < t.left || right > t.right || top < t.top || bottom > t.bottom) {
              out.push(`${name} clipped: L${(left - t.left).toFixed(0)} R${(t.right - right).toFixed(0)} T${(top - t.top).toFixed(0)} B${(t.bottom - bottom).toFixed(0)}`);
            }
            const off = (left + right) / 2 - (t.left + t.right) / 2;
            if (Math.abs(off) > 3) out.push(`${name} off-center by ${off.toFixed(0)}px`);
            return out;
          }),
        );
        problems.push(...found.map((f) => `${shelf}: ${f}`));
      }
      expect(problems).toEqual([]);
    });
  }
});

/** Whether `--plop-roundness` visibly changes anything in the Tweak preview. */
const radiusChanges = (page: Page) =>
  page.locator(".pg-stage").evaluate((stage) => {
    const corners = (css: CSSStyleDeclaration) => `${css.borderTopLeftRadius} ${css.borderTopRightRadius} ${css.borderBottomRightRadius} ${css.borderBottomLeftRadius}`;
    // A corner on anything under 6px (a 3px connector line, a folded corner that isn't peeled) can't be seen.
    const sig = () =>
      [...stage.querySelectorAll("*")].flatMap((el) => {
        const r = el.getBoundingClientRect();
        const own = Math.min(r.width, r.height) >= 6 ? [corners(getComputedStyle(el))] : [];
        const pseudos = ["::before", "::after"].flatMap((p) => {
          const css = getComputedStyle(el, p);
          return css.content !== "none" && Math.min(parseFloat(css.width) || 0, parseFloat(css.height) || 0) >= 6 ? [corners(css)] : [];
        });
        // A range thumb's corners can't be read back (Chrome returns the input's own style), so compare the token it's drawn with.
        if (el instanceof HTMLInputElement && el.type === "range") pseudos.push(getComputedStyle(el).getPropertyValue("--plop-radius-face"));
        return [...own, ...pseudos];
      }).join("|");
    const el = stage as HTMLElement;
    const was = el.style.getPropertyValue("--plop-roundness");
    el.style.setProperty("--plop-roundness", "1");
    const one = sig();
    el.style.setProperty("--plop-roundness", "0");
    const zero = sig();
    el.style.setProperty("--plop-roundness", was);
    return one !== zero;
  });

test.describe("tweak a component", () => {
  test.skip(({ isMobile }) => isMobile, "desktop layout");
  const picker = (page: Page) => page.getByRole("navigation", { name: "Components" });

  test("a quote in a label is escaped in the copied code", async ({ page }) => {
    await page.goto("/playground?tool=tweak&c=icon-button");
    await page.getByLabel("Label (accessible name)").fill('Say "hi"');
    await expect(page.getByRole("region", { name: "Code" }).locator("pre")).toContainText('label={"Say \\"hi\\""}');
  });

  test("lists every component", async ({ page }) => {
    await page.goto("/playground?tool=tweak");
    for (const name of ["Button", "IconButton", "Tag", "Switch", "Checkbox", "StatusTimeline", "Callout", "Progress", "Avatar", "TextField", "Toast",
      "Tooltip", "RadioGroup", "Tabs", "TicketCard", "UnitCard", "StickyNote", "Select", "MultiSelect", "Menu", "TextArea", "SearchField", "StatusDot", "Heading"])
      await expect(picker(page).getByRole("button", { name, exact: true })).toHaveCount(1);
  });

  test("the preview stays in view while editing", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/playground?tool=tweak&c=button");
    await page.getByRole("button", { name: /^Burst/ }).scrollIntoViewIfNeeded();
    const p = (await page.getByRole("region", { name: "Button preview" }).boundingBox())!;
    expect(p.y).toBeGreaterThanOrEqual(0);
    expect(p.y + 40).toBeLessThanOrEqual(720);
  });

  test("Burst uses the kit's Select, no native select", async ({ page }) => {
    await page.goto("/playground?tool=tweak&c=button");
    await expect(page.getByRole("button", { name: /^Burst/ })).toBeVisible();
    await expect(page.getByRole("region", { name: "Props" }).locator("select")).toHaveCount(0);
  });

  test("radius rounds the preview and shows in the code", async ({ page }) => {
    await page.goto("/playground?tool=tweak&c=button");
    const paper = page.getByRole("region", { name: "Button preview" }).locator("[class*=Sticker_paper]").first();
    expect(await paper.evaluate((el) => getComputedStyle(el).borderTopLeftRadius)).not.toBe("0px");
    // Retry: a value set before hydration doesn't reach React on a slow first load.
    await expect(async () => {
      await page.getByRole("slider", { name: "Radius" }).fill("0");
      await expect(page.locator(".pg-radius output")).toHaveText("0×", { timeout: 1000 });
    }).toPass();
    await expect.poll(() => paper.evaluate((el) => getComputedStyle(el).borderTopLeftRadius)).toBe("0px");
    await expect(page.getByRole("region", { name: "Code" }).locator("pre")).toContainText("roundness={0}");
  });

  test("the radius slider leaves with a component it can't change, and its value comes back", async ({ page }) => {
    await page.goto("/playground?tool=tweak&c=button");
    const code = page.getByRole("region", { name: "Code" }).locator("pre");
    await expect(async () => {
      await page.getByRole("slider", { name: "Radius" }).fill("0");
      await expect(page.locator(".pg-radius output")).toHaveText("0×", { timeout: 1000 });
    }).toPass();
    await picker(page).getByRole("button", { name: "IconButton", exact: true }).click();
    await expect(page.getByRole("slider", { name: "Radius" })).toHaveCount(0);
    await expect(code).not.toContainText("roundness");
    await picker(page).getByRole("button", { name: "Button", exact: true }).click();
    await expect(page.getByRole("slider", { name: "Radius" })).toHaveValue("0");
    await expect(code).toContainText("roundness={0}");
  });

  test("a Callout only offers radius once it has an action button", async ({ page }) => {
    await page.goto("/playground?tool=tweak&c=callout");
    await expect(page.getByRole("slider", { name: "Radius" })).toHaveCount(0);
    await expect(async () => {
      await page.getByRole("switch", { name: "With an action" }).click();
      await expect(page.getByRole("slider", { name: "Radius" })).toBeVisible({ timeout: 1000 });
    }).toPass();
    expect(await radiusChanges(page)).toBe(true);
  });

  test("a Loader offers radius for its card or its Cancel button, not for a bare spinner", async ({ page }) => {
    await page.goto("/playground?tool=tweak&c=loader");
    const slider = page.getByRole("slider", { name: "Radius" });
    await expect(slider).toBeVisible();
    await expect(async () => {
      await page.getByRole("switch", { name: "Cancel button" }).click();
      await expect(slider).toHaveCount(0, { timeout: 1000 });
    }).toPass();
    expect(await radiusChanges(page)).toBe(false);
    // The label, not the input: the Radio's drawn box sits over its hidden input.
    await page.getByRole("region", { name: "Props" }).getByText("card", { exact: true }).click();
    await expect(slider).toBeVisible();
    expect(await radiusChanges(page)).toBe(true);
  });

  test("the radius slider shows exactly for the components it visibly changes", async ({ page, browserName }) => {
    test.slow(browserName === "webkit", "loops over every component: over 30s in WebKit on a Linux runner");
    await page.goto("/playground?tool=tweak&c=button");
    await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; }" });
    await expect(picker(page).getByRole("button", { name: "Heading", exact: true })).toBeVisible();
    const names = await picker(page).getByRole("button").allTextContents();
    expect(names.length).toBeGreaterThan(20);
    const wrong: string[] = [];
    for (const name of names) {
      // Retry: a click before hydration doesn't reach React on a slow first load.
      await expect(async () => {
        await picker(page).getByRole("button", { name, exact: true }).click();
        await expect(page.getByRole("region", { name: `${name} preview` })).toBeVisible({ timeout: 1000 });
      }).toPass();
      // The inline Loader's only corners are on a Cancel button that appears once the wait turns slow.
      if (name === "Loader") await expect(page.getByRole("region", { name: "Loader preview" }).getByRole("button", { name: "Cancel" })).toBeVisible({ timeout: 6000 });
      const changes = await radiusChanges(page);
      const shown = (await page.getByRole("slider", { name: "Radius" }).count()) > 0;
      if (shown !== changes) wrong.push(`${name}: slider ${shown ? "shown" : "hidden"}, radius ${changes ? "changes it" : "does nothing"}`);
    }
    expect(wrong).toEqual([]);
  });
});

test.describe("review fixes", () => {
  test.skip(({ isMobile }) => isMobile, "sizes are set per test");

  test("Ctrl/Cmd+Z works after Clear and after tapping the tray, without focusing the board", async ({ page }) => {
    await fresh(page);
    await page.getByRole("button", { name: "Add Button", exact: true }).click();
    await page.getByRole("button", { name: "Add Switch", exact: true }).click();
    await page.keyboard.press("ControlOrMeta+z");
    await expect.poll(() => count(page)).toBe(1);
    await page.getByRole("button", { name: "Clear", exact: true }).click();
    await page.getByRole("alertdialog", { name: "Clear board?" }).getByRole("button", { name: "Clear board" }).click();
    await expect.poll(() => count(page)).toBe(0);
    await page.keyboard.press("ControlOrMeta+z");
    await expect.poll(() => count(page)).toBe(1);
  });

  test("typing a word is one undo step", async ({ page }) => {
    await fresh(page);
    await page.getByRole("button", { name: "Add Button", exact: true }).click();
    const words = page.getByRole("dialog", { name: "Button" }).getByLabel("Words");
    await words.fill("");
    await words.pressSequentially("Hello");
    await board(page).focus();
    await page.keyboard.press("ControlOrMeta+z");
    await expect(board(page).locator("[data-sticker]").first()).toContainText("Post sketch");
    await expect.poll(() => count(page)).toBe(1);
  });

  test("Peel off returns focus to the board", async ({ page }) => {
    await fresh(page);
    await page.getByRole("button", { name: "Add Button", exact: true }).click();
    await page.getByRole("dialog", { name: "Button" }).getByRole("button", { name: "Peel off" }).click();
    await expect(board(page)).toBeFocused();
  });

  test("a list field takes more than 40 characters", async ({ page }) => {
    await fresh(page);
    await page.getByRole("radio", { name: "Status", exact: true }).check();
    await page.getByRole("button", { name: "Add StatusTimeline", exact: true }).click();
    const steps = page.getByRole("dialog", { name: "StatusTimeline" }).getByLabel("Steps");
    await steps.fill("Sketched, Inked, Colored, Lettered, Shipped");
    await expect(steps).toHaveValue("Sketched, Inked, Colored, Lettered, Shipped");
  });

  test("the phone editor sheet leaves the board visible", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await fresh(page);
    await page.getByRole("button", { name: "Add Button", exact: true }).click();
    const e = (await page.getByRole("dialog", { name: "Button" }).boundingBox())!;
    expect(e.height).toBeLessThanOrEqual(844 * 0.56);
  });

  test("on a phone the Tweak preview isn't pinned over the props", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/playground?tool=tweak&c=button");
    // Pinned, its ~450px stage would cover the controls being edited (WCAG 2.4.11).
    await expect.poll(() => page.locator(".pg-preview").evaluate((el) => getComputedStyle(el).position)).toBe("static");
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect.poll(() => page.locator(".pg-preview").evaluate((el) => getComputedStyle(el).position)).toBe("sticky");
  });
});

test("slider thumbs are ink in every engine, not the browser's gray or white", async ({ page }) => {
  await fresh(page);
  const slider = page.getByRole("slider", { name: /Radius/ });
  await slider.fill("0");
  const png = (await slider.screenshot()).toString("base64");
  // Ink pixels in the left fifth, where the thumb sits at the minimum (no filled track there).
  const inked = await page.evaluate(async (png) => {
    const [r, g, b] = getComputedStyle(document.body).getPropertyValue("--plop-ink").trim().match(/\w\w/g)!.map((h) => parseInt(h, 16));
    const img = new Image();
    img.src = `data:image/png;base64,${png}`;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, Math.ceil(img.width / 5), img.height).data;
    let n = 0;
    for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i]! - r!) + Math.abs(d[i + 1]! - g!) + Math.abs(d[i + 2]! - b!) < 60) n++;
    return n;
  }, png);
  expect(inked).toBeGreaterThan(40);
});

test("the toolbar's radius slider has a usable track on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await fresh(page);
  const track = (await page.getByRole("slider", { name: /Radius/ }).boundingBox())!;
  expect(track.width).toBeGreaterThanOrEqual(64);
});
