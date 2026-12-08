import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const disclaimer =
  "Disclaimer: This is an independent, personal initiative, not officially affiliated with or endorsed by Velukkudi Discourses or its associated organisations.";

async function checkFooter(page: import("@playwright/test").Page) {
  const footer = page.getByRole("contentinfo");
  await expect(footer.getByText(disclaimer, { exact: true })).toHaveCount(1);
  await expect(
    footer.getByRole("link", { name: "enpanilibrary@gmail.com", exact: true }),
  ).toHaveAttribute("href", "mailto:enpanilibrary@gmail.com");
  // Measure both in the same render frame: a mobile route scroll can occur
  // between separate browser evaluations.
  const gap = await footer.evaluate(
    (el) =>
      el.getBoundingClientRect().top -
      document.querySelector("main")!.getBoundingClientRect().bottom,
  );
  expect(gap).toBeGreaterThanOrEqual(0);
}

test("shared footer is present across library, reading, collection, audio and About pages", async ({
  page,
}) => {
  for (const url of [
    "/",
    "/categories",
    "/search",
    "/read-reflect",
    "/collections",
    "/watch-discover",
    "/about",
  ]) {
    await page.goto(url);
    await checkFooter(page);
    await expect(
      page.getByText(
        /The catalogue, collection mappings, featured links, and category order/,
      ),
    ).toHaveCount(0);
  }
  await page.goto("/");
  await page.getByRole("link", { name: "View Enpani" }).first().click();
  await checkFooter(page);
  await page
    .getByRole("link", { name: "Read English Transcription", exact: true })
    .click();
  await checkFooter(page);
  await page.goto("/collections");
  await page
    .getByRole("link", { name: /The Art of a Beautiful Family/ })
    .click();
  await checkFooter(page);
});

test("both search forms retain only number-range advanced controls", async ({
  page,
}) => {
  for (const url of ["/search", "/read-reflect"]) {
    await page.goto(url);
    await page.getByText("Advanced Search", { exact: true }).click();
    await expect(page.getByLabel("From EnPani Number")).toBeVisible();
    await expect(page.getByLabel("To EnPani Number")).toBeVisible();
    await expect(page.locator('input[type="date"]')).toHaveCount(0);
    await expect(page.getByText(/Date filtering is unavailable/)).toHaveCount(
      0,
    );
    await page.getByLabel("From EnPani Number").fill("50");
    await page.getByLabel("To EnPani Number").fill("100");
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await expect(page).toHaveURL(/numberFrom=50&numberTo=100/);
  }
});

test("About and footer retain readable layouts on phone, tablet and desktop", async ({
  page,
}) => {
  for (const width of [390, 800, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/about");
    await expect(
      page.getByRole("heading", { name: "About EnPani", level: 1 }),
    ).toBeVisible();
    await expect(
      page.locator(".about-prose").getByRole("heading", { level: 2 }),
    ).toHaveText([
      "EnPani — A Treasure of Timeless Wisdom",
      "Our Little Kainkaryam",
      "Explore, Reflect and Practise",
      "An Offering of Gratitude",
      "We Welcome Your Suggestions",
      "Disclaimer",
    ]);
    await expect(page.locator(".about-prose li")).toHaveText([
      "Explore EnPanis by topic, category or keyword.",
      "Discover related discourses through curated collections.",
      "Read available summaries and transcriptions.",
      "Listen, reflect and revisit Swami's teachings at their own pace.",
    ]);
    await expect(
      page.getByText(
        "A little effort to make a vast treasure of wisdom easier to explore.",
        { exact: true },
      ),
    ).toHaveCount(1);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await checkFooter(page);
  }
  const axe = await new AxeBuilder({ page }).analyze();
  expect(
    axe.violations.filter(
      (v) => v.impact === "critical" || v.impact === "serious",
    ),
  ).toEqual([]);
});
