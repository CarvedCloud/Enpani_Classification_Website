import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

async function expectNoSeriousAccessibilityViolations(page: Page) {
  const results = await new AxeBuilder({ page }).analyze();
  const seriousOrCritical = results.violations.filter(
    (violation) =>
      violation.impact === "serious" || violation.impact === "critical",
  );

  expect(seriousOrCritical).toEqual([]);
}

test("the home page presents the approved devotional-library hero", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", {
      name: "Discover the Timeless Wisdom of Sanatana dharma",
      level: 1,
    }),
  ).toBeVisible();
  await expect(
    page.getByText(
      "4000+ audios on Bhakti, Azhwars, Acharyas, Scriptures, Festivals and more.",
    ),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Explore the Library/i }),
  ).toHaveAttribute("href", "/categories");
  await expect(page.locator('img[src*="enpani-squirrel.png"]')).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Begin with these reflections" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "View Enpani" }).first().click();
  await expect(
    page.getByRole("heading", { name: "Include God In The Game" }),
  ).toBeVisible();
  await expect(page.locator(".audio-detail-artwork")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Play video", exact: true }),
  ).toBeVisible();
});

test("a visitor can search and open a real catalogue audio", async ({
  page,
}) => {
  await page.goto("/search");
  await page
    .getByRole("searchbox", { name: /search the catalogue/i })
    .fill("Introduction");
  await page.getByRole("button", { name: "Search" }).click();

  await expect(page).toHaveURL(/\/search\?q=Introduction/);
  await expect(
    page.getByRole("heading", { name: /results for/i }),
  ).toBeVisible();

  await page
    .getByRole("link", { name: "Introduction", exact: true })
    .first()
    .click();
  await expect(
    page.getByRole("heading", { name: "Introduction", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Enpani #2", { exact: true })).toBeVisible();
});

test("a visitor can read the EnPani About page", async ({ page }) => {
  await page.goto("/about");

  await expect(
    page.getByRole("heading", { name: "About EnPani", level: 1 }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Explore, Reflect and Practise" }),
  ).toBeVisible();
});

test("the search catalogue exposes only primary taxonomy filters", async ({
  page,
}) => {
  await page.goto("/search");

  await expect(page.getByLabel("Main Category")).toBeVisible();
  await expect(page.getByLabel("Subcategory")).toBeVisible();
  await expect(page.getByLabel("Main Group")).toHaveCount(0);
  await expect(page.getByLabel("Sub Group")).toHaveCount(0);
});

test("desktop Categories remains open while entering and scrolling its menu", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "Desktop-only menu.");

  await page.goto("/");
  const trigger = page.getByRole("button", { name: /Categories/ });
  await trigger.hover();

  const menu = page.getByLabel("Browse categories");
  await expect(menu).toBeVisible();
  await menu.locator(".category-menu-list").first().hover();
  await page.mouse.wheel(0, 360);
  await expect(menu).toBeVisible();
  await expect
    .poll(() =>
      menu
        .locator(".category-menu-list")
        .first()
        .evaluate((el) => el.scrollTop),
    )
    .toBeGreaterThan(0);
});

test("keyboard visitors can enter the chosen subcategory panel and dismiss it", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "Desktop keyboard journey.");
  await page.goto("/");
  const trigger = page.getByRole("button", { name: /^Categories/ });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const expand = page.getByRole("button", {
    name: "Show subcategories for The Bigger Picture",
    exact: true,
  });
  await expand.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#submenu-categories > a")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    page.locator("#submenu-categories .category-menu-list a").first(),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
});

test("a visitor can browse a source-backed category to an audio", async ({
  page,
}) => {
  await page.goto("/categories");
  await page.getByRole("link", { name: /Updates & Announcements/ }).click();
  await expect(
    page.getByRole("heading", { name: "Updates & Announcements", level: 1 }),
  ).toBeVisible();

  await page
    .getByRole("link", { name: "Introduction", exact: true })
    .first()
    .click();
  await expect(page).toHaveURL(/\/audio\/introduction-/);
  await expect(
    page.getByRole("heading", { name: "Introduction", exact: true }),
  ).toBeVisible();
});

test("video detail uses one divider and a reduced record-title scale", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "View Enpani" }).first().click();

  await expect(page.locator(".audio-video-section")).toHaveCSS(
    "border-top-width",
    "0px",
  );
  const titleSize = await page
    .locator(".audio-detail-copy .catalogue-title")
    .evaluate((element) =>
      Number.parseFloat(getComputedStyle(element).fontSize),
    );
  const viewportWidth = page.viewportSize()?.width ?? 0;
  const sharedCatalogueTitleSize = Math.min(
    Math.max(viewportWidth * 0.05, 48),
    76.8,
  );
  expect(titleSize).toBeLessThan(sharedCatalogueTitleSize);
});

test("New Arrivals shows 20 distinct numerically descending Enpanis", async ({
  page,
}) => {
  await page.goto("/new-arrivals");

  await expect(
    page.getByRole("heading", { name: "New arrivals", level: 1 }),
  ).toBeVisible();
  await expect(page.locator(".taxonomy-audio-item")).toHaveCount(20);
  const numbers = (await page.locator(".audio-number").allTextContents()).map(
    (text) => Number(text.match(/#(\d+)/)?.[1]),
  );
  expect(numbers.every(Number.isSafeInteger)).toBe(true);
  expect(new Set(numbers).size).toBe(20);
  expect(numbers).toEqual([...numbers].sort((a, b) => b - a));
});

test("collections come from the live editorial mapping", async ({ page }) => {
  await page.goto("/collections");

  await expect(
    page.getByRole("link", { name: /The Art of a Beautiful Family/ }),
  ).toBeVisible();
});

test("the home page and a catalogue page have no serious axe violations", async ({
  page,
}) => {
  await page.goto("/");
  await expectNoSeriousAccessibilityViolations(page);

  await page.goto("/categories");
  await expectNoSeriousAccessibilityViolations(page);
});

test("mobile navigation opens and reaches search", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-chrome", "Mobile-only journey.");

  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /Categories/ })
    .click();
  await page
    .getByRole("link", { name: "View all categories", exact: true })
    .click();

  await expect(page).toHaveURL("/categories");
});

test("mobile hero places the library action on the Krishna banner", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-chrome", "Mobile-only layout.");

  await page.goto("/");
  const artwork = page.locator(".hero-mobile-artwork");
  const link = artwork.getByRole("link", { name: /Explore the Library/i });

  await expect(link).toBeVisible();
  const [artworkBox, linkBox] = await Promise.all([
    artwork.boundingBox(),
    link.boundingBox(),
  ]);
  expect(artworkBox).not.toBeNull();
  expect(linkBox).not.toBeNull();
  expect(linkBox!.x).toBeGreaterThanOrEqual(artworkBox!.x);
  expect(linkBox!.y).toBeGreaterThanOrEqual(artworkBox!.y);
  expect(linkBox!.y).toBeLessThan(artworkBox!.y + artworkBox!.height / 2);
});
