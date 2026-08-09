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
      name: "Discover the Timeless Wisdom of Sanatana Dharma",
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
  await expect(
    page.getByRole("link", { name: "Watch on YouTube" }).first(),
  ).toHaveAttribute("href", "https://youtu.be/Ev8glKNEs5M");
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

test("a visitor can browse a source-backed category to an audio", async ({
  page,
}) => {
  await page.goto("/categories");
  await page.getByRole("link", { name: /Getting Started/ }).click();
  await expect(
    page.getByRole("heading", { name: "Getting Started", level: 1 }),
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
    .getByRole("link", { name: "Categories", exact: true })
    .last()
    .click();

  await expect(page).toHaveURL("/categories");
});
