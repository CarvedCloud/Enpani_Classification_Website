import { expect, test } from "@playwright/test";

test("desktop menus align with their own triggers and stay inside the viewport", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "Desktop dropdown geometry");
  await page.setViewportSize({ width: 1920, height: 900 });
  await page.goto("/");
  const categories = page.getByRole("button", { name: /^Categories/ });
  const arrivals = page.getByRole("button", { name: /^New Arrivals/ });
  const categoryPanel = page.getByLabel("Browse categories");
  const arrivalsPanel = page.getByLabel("Browse new arrivals");
  await categories.hover();
  await expect(categoryPanel).toBeVisible();
  const trigger = (await categories.boundingBox())!;
  const menu = (await categoryPanel.boundingBox())!;
  expect(Math.abs(menu.x - trigger.x)).toBeLessThan(2);
  expect(menu.y - (trigger.y + trigger.height)).toBeLessThan(2);
  await arrivals.hover();
  await expect(categoryPanel).toBeHidden();
  await expect(arrivalsPanel).toHaveClass(/\bsingle-panel\b/);
  for (const width of [1920, 1181]) {
    await page.setViewportSize({ width, height: 650 });
    await expect
      .poll(async () => {
        const box = (await arrivalsPanel.boundingBox())!;
        return Math.max(
          -box.x,
          box.x + box.width - width,
          box.y + box.height - 650,
        );
      })
      .toBeLessThanOrEqual(0);
  }
});

test("journey, reading, and arrivals menus support direct navigation and keyboard close", async ({
  page,
}) => {
  await page.goto("/");
  const mobile = await page
    .getByRole("button", { name: "Open navigation" })
    .isVisible();
  if (mobile) {
    await page.getByRole("button", { name: "Open navigation" }).click();
    const dialog = page.getByRole("dialog");
    const box = await dialog.boundingBox();
    expect(box!.width).toBeLessThan(page.viewportSize()!.width * 0.86);
    await dialog.getByRole("button", { name: /Collections/ }).click();
    const journey = dialog.locator(".drawer-scroll > button").first();
    await journey.click();
    await expect(
      dialog.getByRole("link", { name: "View Entire Journey" }),
    ).toBeVisible();
    const part = dialog.locator(".drawer-scroll > a").nth(1);
    const href = await part.getAttribute("href");
    await part.click();
    await expect(page).toHaveURL(href!);
    await expect(page.getByRole("dialog")).not.toBeVisible();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
    const target = page.locator(
      `[id="${decodeURIComponent(new URL(href!, page.url()).hash.slice(1))}"]`,
    );
    await expect(target).toBeInViewport();
    await page.getByRole("button", { name: "Open navigation" }).click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: /Read & Reflect/ })
      .click();
    await expect(
      page.getByRole("link", { name: "View All Read & Reflect" }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Open navigation" }).click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: /New Arrivals/ })
      .click();
    expect(await page.locator(".drawer-scroll > a").count()).toBe(21);
    await page.getByRole("button", { name: "Close navigation" }).click();
  } else {
    await page.getByRole("button", { name: /^Collections/ }).hover();
    const menu = page.getByLabel("Browse collections");
    await expect(menu).toBeVisible();
    expect((await menu.boundingBox())!.x).toBeGreaterThanOrEqual(0);
    await menu.locator(".category-expand-button").last().click();
    const part = menu
      .locator(".category-menu-subcategories .category-menu-list a")
      .last();
    const href = await part.getAttribute("href");
    await part.click();
    await expect(page).toHaveURL(href!);
    await expect(
      page.locator(`[id="${new URL(href!, page.url()).hash.slice(1)}"]`),
    ).toBeInViewport();
    await page.getByRole("button", { name: /^Read & Reflect/ }).click();
    await expect(page.getByLabel("Browse read & reflect")).toBeVisible();
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: /^New Arrivals/ }).click();
    const arrivals = page.getByLabel("Browse new arrivals");
    expect(await arrivals.locator(".category-menu-list a").count()).toBe(20);
    const numbers = (
      await arrivals.locator(".category-menu-list a").allTextContents()
    ).map((v) => Number(v.match(/#(\d+)/)?.[1]));
    expect(numbers).toEqual([...numbers].sort((a, b) => b - a));
    await page.keyboard.press("Escape");
    await expect(
      page.getByRole("button", { name: /^New Arrivals/ }),
    ).toBeFocused();
  }
  await expect(page.locator(".last-synced")).toContainText("IST");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(page.viewportSize()!.width);
});
