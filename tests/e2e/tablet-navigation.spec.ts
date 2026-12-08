import { expect, test, type Locator, type Page } from "@playwright/test";

test("publication submenu keeps the full subtitle, status and direct part links within the tablet drawer", async ({
  page,
}) => {
  test.skip(
    !process.env.ENPANI_PUBLICATION_FIXTURE,
    "Requires the synthetic publication workbook.",
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation" }).tap();
  const drawer = page.getByRole("dialog");
  await drawer.getByRole("button", { name: "Collections" }).tap();
  await drawer.getByRole("button", { name: /Ongoing journey fixture/ }).tap();
  await expect(
    drawer.getByText("Long subtitle for the journey menu"),
  ).toBeVisible();
  await expect(drawer.getByText("IN PROGRESS", { exact: true })).toBeVisible();
  await expect(
    drawer.getByRole("link", { name: "View Entire Journey" }),
  ).toBeVisible();
  const part = drawer.getByRole("link", { name: "1. First", exact: true });
  const href = await part.getAttribute("href");
  await part.tap();
  await expect(page).toHaveURL(href!);
  await expect(drawer).not.toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Ongoing journey fixture" }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(page.viewportSize()!.width);
});

async function openCategoryBrowser(page: Page) {
  await page.goto("/");
  const mobileButton = page.getByRole("button", { name: "Open navigation" });
  const mobile = await mobileButton.isVisible();
  if (mobile) {
    await mobileButton.tap();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: /Categories/ })
      .tap();
    return { mobile, list: page.locator(".drawer-scroll") };
  }
  await page.getByRole("button", { name: /^Categories/ }).tap();
  await expect(page.getByLabel("Browse categories")).toBeVisible();
  return {
    mobile,
    list: page.locator(".category-menu-main .category-menu-list"),
  };
}

async function scrollMenu(page: Page, list: Locator, browserName: string) {
  await list.scrollIntoViewIfNeeded();
  const before = await list.evaluate((el) => el.scrollTop);
  const pageBefore = await page.evaluate(() => window.scrollY);
  if (browserName === "chromium") {
    const box = await list.boundingBox();
    if (!box) throw new Error("Menu scroll region has no bounds");
    const cdp = await page.context().newCDPSession(page);
    const x = box.x + box.width / 2;
    const startY = box.y + Math.min(box.height - 12, 220);
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x, y: startY }],
    });
    for (let step = 1; step <= 10; step++) {
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x, y: startY - step * 16 }],
      });
      await page.waitForTimeout(20);
    }
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await cdp.detach();
  } else {
    // Playwright WebKit exposes taps but not swipe gestures. Check native overflow
    // and subsequent touch selection; a real iPad swipe remains a manual check.
    await list.evaluate((el) => el.scrollBy(0, 180));
  }
  await expect
    .poll(() => list.evaluate((el) => el.scrollTop))
    .toBeGreaterThan(before);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(pageBefore);
}

test("tablet category lists scroll, remain open and allow selection at the end", async ({
  page,
  browserName,
}) => {
  const { mobile, list } = await openCategoryBrowser(page);
  await scrollMenu(page, list, browserName);
  const menu = mobile
    ? page.getByRole("dialog")
    : page.getByLabel("Browse categories");
  await expect(menu).toBeVisible();
  if (mobile) {
    const category = list.getByRole("button").last();
    const name = (await category.innerText()).replace(/\s*›\s*$/, "");
    await category.scrollIntoViewIfNeeded();
    await category.tap();
    await list
      .getByRole("link", { name: `View All ${name}`, exact: true })
      .tap();
    await expect(
      page.getByRole("heading", { name, level: 1, exact: true }),
    ).toBeVisible();
  } else {
    const link = list.locator(".category-menu-row > a").last();
    const name = await link.innerText();
    await link.scrollIntoViewIfNeeded();
    await link.tap();
    await expect(
      page.getByRole("heading", { name, level: 1, exact: true }),
    ).toBeVisible();
  }
});

test("tablet visitors can expand and select a subcategory without hover", async ({
  page,
  browserName,
}) => {
  const { mobile, list } = await openCategoryBrowser(page);
  let subcategory: Locator;
  if (mobile) {
    const category = list.getByRole("button", { name: /The Bigger Picture/ });
    await category.scrollIntoViewIfNeeded();
    await category.tap();
    await scrollMenu(page, list, browserName);
    subcategory = list.getByRole("link").last();
    await subcategory.scrollIntoViewIfNeeded();
  } else {
    const expand = page.getByRole("button", {
      name: "Show subcategories for The Bigger Picture",
      exact: true,
    });
    await expand.scrollIntoViewIfNeeded();
    await expand.tap();
    const sublist = page.locator(
      ".category-menu-subcategories .category-menu-list",
    );
    await scrollMenu(page, sublist, browserName);
    subcategory = sublist.getByRole("link").last();
    await subcategory.scrollIntoViewIfNeeded();
  }
  const href = await subcategory.getAttribute("href");
  await subcategory.tap();
  await expect(page).toHaveURL(href!);
  await expect(
    page.getByRole("heading", {
      name: "The Bigger Picture",
      level: 1,
      exact: true,
    }),
  ).toBeVisible();
});

test("tablet menu closes deliberately and native search filters remain selectable", async ({
  page,
}) => {
  const { mobile } = await openCategoryBrowser(page);
  if (mobile) {
    await page.getByRole("button", { name: "Close navigation" }).tap();
    await expect(page.locator("#mobile-navigation")).not.toBeVisible();
  } else {
    await page.getByRole("button", { name: /^Categories/ }).tap();
    await expect(page.getByLabel("Browse categories")).not.toBeVisible();
  }
  await page.goto("/search");
  await page
    .getByRole("combobox", { name: "Main Category", exact: true })
    .selectOption("The Bigger Picture");
  await page.getByRole("button", { name: "Search", exact: true }).tap();
  await expect(page.locator(".taxonomy-audio-item").first()).toContainText(
    "The Bigger Picture",
  );
});
