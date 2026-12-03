import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("number search finds the actual record with all supported prefixes", async ({
  page,
}) => {
  for (const query of ["3759", "#3759", "EnPani 3759"]) {
    await page.goto(`/search?q=${encodeURIComponent(query)}`);
    await expect(
      page.locator(".taxonomy-audio-item").first().locator(".audio-number"),
    ).toHaveText("Enpani #3759");
    await expect(page.locator(".taxonomy-audio-item").first()).toContainText(
      "EnPani number",
    );
  }
});

test("advanced ranges combine with categories, retain pagination and clear", async ({
  page,
}) => {
  await page.goto("/search?numberFrom=50&numberTo=100");
  await expect(page.getByLabel("From EnPani Number")).toHaveValue("50");
  await expect(page.getByLabel("Date From")).toHaveCount(0);
  await expect(page.getByLabel("Date To")).toHaveCount(0);
  for (const text of await page.locator(".audio-number").allTextContents()) {
    expect(Number(text.match(/#(\d+)/)?.[1])).toBeGreaterThanOrEqual(50);
    expect(Number(text.match(/#(\d+)/)?.[1])).toBeLessThanOrEqual(100);
  }
  await page.getByRole("link", { name: "Next", exact: true }).click();
  await expect(page).toHaveURL(/numberFrom=50&numberTo=100&page=2/);
  await page
    .getByRole("combobox", { name: "Main Category", exact: true })
    .selectOption("Festivals");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(page.locator(".taxonomy-audio-item").first()).toContainText(
    "Festivals",
  );
  await page.getByRole("link", { name: "Clear Filters", exact: true }).click();
  await expect(page).toHaveURL("/search");
  await expect(
    page.getByRole("combobox", { name: "Main Category", exact: true }),
  ).toHaveValue("");
  await expect(page.getByLabel("From EnPani Number")).toHaveValue("");
  await page.goto("/search?numberFrom=100&numberTo=50");
  await expect(page.locator(".search-errors")).toContainText("must not exceed");
  await expect(page.locator(".taxonomy-audio-item")).toHaveCount(0);
});

test("reading pages preserve the record and link back to listening", async ({
  page,
}) => {
  await page.goto("/read-reflect?q=3759");
  const card = page.locator(".reading-card").first();
  await expect(card).toContainText("EnPani #3759");
  await card.getByRole("link", { name: /^Read EnPani/ }).click();
  await expect(page.locator("#english-summary .reading-text")).toContainText(
    "This video",
  );
  await expect(
    page.getByRole("heading", { name: "English Transcription", exact: true }),
  ).toHaveCount(0);
  const readingUrl = page.url();
  await page.getByRole("link", { name: "Listen to Original EnPani" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator(".audio-detail-description")).toHaveCount(0);
  await page.getByRole("link", { name: "Read Summary", exact: true }).click();
  await expect(page).toHaveURL(`${readingUrl}#english-summary`);
});

test("collection entries share the original reading pages and transcriptions", async ({
  page,
}) => {
  await page.goto("/collections");
  await page
    .getByRole("link", { name: /The Art of a Beautiful Family/ })
    .click();
  const entry = page
    .locator(".taxonomy-audio-item")
    .filter({
      has: page.getByRole("link", {
        name: "Read Tamil Transcription",
        exact: true,
      }),
    })
    .first();
  await expect(
    entry.getByRole("link", { name: "Listen", exact: true }),
  ).toBeVisible();
  await entry
    .getByRole("link", { name: "Read Tamil Transcription", exact: true })
    .click();
  await expect(page).toHaveURL(/\/read-reflect\/[^#]+#tamil-transcription$/);
  await expect(
    page.locator("#tamil-transcription .reading-text"),
  ).toContainText(/\p{Script=Tamil}/u);
});

test("readers show the written sections currently supplied by the live Sheet", async ({
  page,
}) => {
  for (const number of ["562", "37", "901"]) {
    await page.goto(`/read-reflect?q=${number}`);
    const card = page
      .locator(".reading-card")
      .filter({ has: page.getByText(`EnPani #${number}`, { exact: true }) });
    await expect(card).toHaveCount(1);
    const formats = await card.locator(".reading-formats").innerText();
    await card.getByRole("link", { name: /^Read EnPani/ }).click();
    await expect(
      page.getByRole("heading", { name: "English Summary", exact: true }),
    ).toHaveCount(formats.includes("English Summary") ? 1 : 0);
    await expect(
      page.getByRole("heading", { name: "English Transcription", exact: true }),
    ).toHaveCount(formats.includes("English Transcription") ? 1 : 0);
    await expect(
      page.getByRole("heading", { name: "Tamil Transcription", exact: true }),
    ).toHaveCount(formats.includes("Tamil Transcription") ? 1 : 0);
  }
});

test("records with no written content have no reader and remain searchable for listening", async ({
  page,
}) => {
  await page.goto("/search?q=EnPani%2051");
  const link = page.locator(".taxonomy-audio-item").first().locator("h3 a");
  const href = await link.getAttribute("href");
  await link.click();
  await expect(
    page.getByRole("heading", { name: "Puri Rath Yatra", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".reading-links")).toHaveCount(0);
  await page.goto(href!.replace("/audio/", "/read-reflect/"));
  await expect(
    page.getByRole("heading", { name: "This page is not in the library" }),
  ).toBeVisible();
});

test("reading pages and advanced search have no serious accessibility violations", async ({
  page,
}) => {
  for (const url of ["/read-reflect", "/search?numberFrom=50&numberTo=100"]) {
    await page.goto(url);
    const results = await new AxeBuilder({ page }).analyze();
    expect(
      results.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical",
      ),
    ).toEqual([]);
  }
});
