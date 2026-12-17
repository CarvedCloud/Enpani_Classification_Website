import { expect, test } from "@playwright/test";
import { collectionSlug } from "../../lib/collections/collection-names";
import { writeFile } from "node:fs/promises";

const privateName = "Private journey fixture";
const privateSlug = collectionSlug(privateName);
test.skip(
  !process.env.ENPANI_PUBLICATION_FIXTURE,
  "Requires the opt-in synthetic worksheet server.",
);

test("successfully synchronised releases update pages and sitemap; failed imports keep last good data", async ({
  request,
}, info) => {
  const file = process.env.ENPANI_FIXTURE_TRANSITION_FILE;
  test.skip(
    !file || info.project.name !== "chromium",
    "Requires dedicated transition fixture and one worker.",
  );
  const requestRefresh = async () => {
    const response = await request.post("/api/revalidate", {
      headers: { Authorization: "Bearer " + process.env.REVALIDATION_SECRET },
    });
    expect(response.ok()).toBe(true);
  };
  const getStatus = async () =>
    (await request.get("/api/library-status")).json();
  const journeyPath = "/collections/" + privateSlug;
  const initial = await getStatus();
  expect((await request.get(journeyPath)).status()).toBe(404);
  try {
    await writeFile(file!, "publish");
    await requestRefresh();
    await expect
      .poll(async () => (await getStatus()).revision)
      .not.toBe(initial.revision);
    const publicStatus = await getStatus();
    expect((await request.get(journeyPath)).status()).toBe(200);
    expect(await (await request.get("/")).text()).toContain(privateName);
    expect(await (await request.get("/watch-discover")).text()).toContain(
      "Secret fixture video",
    );
    expect(await (await request.get("/about")).text()).toContain(
      "Fixture introduction",
    );
    expect(await (await request.get("/sitemap.xml")).text()).toContain(
      journeyPath,
    );
    await writeFile(file!, "fail");
    await requestRefresh();
    expect((await request.get(journeyPath)).status()).toBe(200);
    expect(await getStatus()).toMatchObject({
      revision: publicStatus.revision,
      syncedAt: publicStatus.syncedAt,
    });
  } finally {
    await writeFile(file!, "");
    await requestRefresh();
    await expect
      .poll(async () => (await getStatus()).revision)
      .toBe(initial.revision);
  }
  expect((await request.get(journeyPath)).status()).toBe(404);
  expect(await (await request.get("/watch-discover")).text()).not.toContain(
    "Secret fixture video",
  );
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain(
    journeyPath,
  );
});

test("public rendering excludes hidden material, keeps mapped EnPanis, and shows journey statuses", async ({
  page,
  request,
}) => {
  const forbidden = [
    "/private-preview",
    "/private-preview/journeys/" + privateSlug,
    "/collections/" + privateSlug,
    "/api/private-preview",
    "/api/library-status",
    "/sitemap.xml",
    "/",
    "/watch-discover",
    "/collections",
    "/search?q=Private+journey+fixture",
  ];
  for (const path of forbidden) {
    const response = await request.get(path);
    expect(await response.text(), path).not.toMatch(
      /Secret fixture video|BBBBBBBBBBB|Read-only review/,
    );
    if (path.startsWith("/private-preview") || path.startsWith("/collections/"))
      expect(response.status(), path).toBe(404);
  }
  await page.goto("/collections");
  await expect(page.getByText("COMING SOON", { exact: true })).toBeVisible();
  await expect(page.getByText("IN PROGRESS", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: /Empty journey fixture/ }).click();
  await expect(
    page.getByText("A meaningful journey awaits you!", { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Play Entire Journey|Play This Part/ }),
  ).toHaveCount(0);
  await page.goto("/search?q=4011");
  await expect(
    page.getByRole("link", { name: "Fixture Dharma teaching" }),
  ).toBeVisible();
  await expect(page.getByText("Preview Mode", { exact: true })).toHaveCount(0);
});

test("featured and grouped videos are not duplicated; portrait and MP4 load only inside the modal", async ({
  page,
}) => {
  await page.route("https://www.youtube-nocookie.com/**", (route) =>
    route.fulfill({ body: "video fixture" }),
  );
  await page.route("https://media.example.org/**", (route) => route.abort());
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Featured Highlights" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Explore All" }).click();
  await expect(page.locator("iframe, video")).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Fixture introduction", exact: true }),
  ).toHaveCount(1);
  await expect(
    page.getByRole("heading", { name: "Festival", exact: true }),
  ).toHaveCount(1);
  await expect(
    page
      .locator(".library-video-card")
      .getByRole("link", { name: "Categories", exact: true }),
  ).toHaveCount(1);
  await page
    .getByRole("button", { name: "Watch Video: Portrait fixture video" })
    .click();
  const modal = page.getByRole("dialog");
  await expect(modal.locator("iframe")).toHaveClass("portrait-player");
  await expect(
    modal.getByRole("link", { name: /Watch on the original platform/ }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("iframe")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Watch Video: MP4 fixture video" })
    .click();
  await expect(modal.locator("video")).toBeVisible();
  await expect(modal.getByRole("alert")).toContainText("could not be played");
  await modal.getByRole("button", { name: "Close video" }).click();
  await expect(page.locator("video")).toHaveCount(0);
  await page.goto("/about");
  await expect(
    page.getByRole("heading", { name: "Library Introduction", exact: true }),
  ).toBeVisible();
});
