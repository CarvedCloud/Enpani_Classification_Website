import { expect, test, type Locator, type Page } from "@playwright/test";

async function openCategoryBrowser(page: Page) {
  await page.goto("/");
  const mobileButton = page.getByRole("button", { name: "Open navigation" });
  const mobile = await mobileButton.isVisible();
  if (mobile) {
    await mobileButton.tap();
    await page.locator(".mobile-category-browser > summary").tap();
    return { mobile, list: page.locator(".mobile-category-list") };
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
    ? page.locator(".mobile-category-browser")
    : page.getByLabel("Browse categories");
  await expect(menu).toBeVisible();
  if (mobile) {
    const category = list.locator(".mobile-category-item").last();
    const summary = category.locator("summary");
    const name = await summary.innerText();
    await summary.scrollIntoViewIfNeeded();
    await summary.tap();
    await category
      .getByRole("link", { name: `All ${name}`, exact: true })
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
    const category = list
      .locator(".mobile-category-item")
      .filter({ has: page.getByText("The Bigger Picture", { exact: true }) });
    await category.locator("summary").scrollIntoViewIfNeeded();
    await category.locator("summary").tap();
    subcategory = category.getByRole("link").last();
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
