import { expect, test } from "@playwright/test";
import { writeFile } from "node:fs/promises";
import { nameHash } from "../../lib/collections/collection-names";

test.skip(
  process.env.ENPANI_MEDIA_FIXTURE !== "1",
  "Requires the revised workbook fixture.",
);

test("the Glimpses directory retains its old URL", async ({ page }) => {
  await page.goto("/watch-discover");
  await expect(page).toHaveTitle(/Glimpses of Wisdom/);
  await expect(
    page.getByRole("heading", { name: "Glimpses of Wisdom", exact: true }),
  ).toBeVisible();
});

test("mapped totals include an EnPani even if its media is not available", async ({
  page,
}) => {
  await page.goto(
    `/watch-discover/festival-${nameHash("festival")}/4-10-${nameHash("4.10")}`,
  );
  await expect(page.getByText("2 EnPanis · 1 available to play")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Play All EnPanis", exact: true }),
  ).toBeEnabled();
});

test("a prominent asset has one overview card that also links to its subgroup", async ({
  page,
}) => {
  await page.goto(
    `/watch-discover/margazhi-with-andal-${nameHash("margazhi with andal")}`,
  );
  const cardTitle = page.getByRole("heading", {
    name: "Introduction fixture",
    exact: true,
  });
  await expect(cardTitle).toHaveCount(1);
  await expect(
    page.getByText("A unique introduction summary", { exact: true }),
  ).toHaveCount(1);
  await page.getByRole("link", { name: "Explore Topic: Welcome" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Welcome" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "View Entire Series" }).click();
  await page.getByRole("link", { name: /Thiruppavai 01/ }).click();
  await expect(page.locator(".library-video-card h3")).toHaveText([
    "Thiruppavai 01 Part 1",
    "Thiruppavai 01 Part 2",
  ]);
});

test("desktop menu geometry stays fixed when changing to a row with no submenu", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "Desktop menu");
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/watch-discover");
  const trigger = page.getByRole("button", {
    name: /Glimpses of Wisdom/,
  });
  await trigger.hover();
  const menu = page.locator("#menu-watch-discover");
  await expect(menu).toBeVisible();
  const first = menu.locator(".category-menu-row > a").first();
  const solo = menu
    .locator(".category-menu-row > a")
    .filter({ hasText: "Solo Series" });
  await first.focus();
  const before = (await menu.boundingBox())!;
  await solo.focus();
  const after = (await menu.boundingBox())!;
  expect(after.width).toBeCloseTo(before.width, 0);
  expect(after.x).toBeCloseTo(before.x, 0);
  expect(after.height).toBeCloseTo(before.height, 0);
  await expect(solo).toHaveAttribute("data-active", "true");
  await first.hover();
  await expect(first).toHaveAttribute("data-active", "true");
  await solo.hover();
  await expect(solo).toHaveAttribute("data-active", "true");
  await first.hover();
  const sidebar = menu.locator(".category-menu-subcategories");
  await expect(
    sidebar.getByRole("link", { name: /Library Introduction/ }),
  ).toBeVisible();
  await sidebar.getByRole("link", { name: /Library Introduction/ }).hover();
  await expect(menu).toBeVisible();
  const focused = sidebar.getByRole("link", { name: /Library Introduction/ });
  await focused.focus();
  await solo.hover();
  await expect(focused).toBeFocused();
  const badgeBounds = await solo.locator(".journey-new-badge").boundingBox();
  const titleBounds = await solo.locator(".nav-item-title").boundingBox();
  expect(badgeBounds!.x).toBeGreaterThanOrEqual(
    titleBounds!.x + titleBounds!.width - 1,
  );
});

test("Margazhi's watch URL Maximise and Fullscreen resize the same portrait player", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("https://www.youtube-nocookie.com/**", (route) =>
    route.fulfill({ body: "embed fixture" }),
  );
  await page.goto(
    `/watch-discover/margazhi-with-andal-${nameHash("margazhi with andal")}`,
  );
  await page
    .getByRole("button", { name: "Watch Video: Introduction fixture" })
    .click();
  const viewer = page.getByRole("dialog");
  const frame = viewer.locator("iframe");
  await expect(frame).toBeVisible();
  await expect(frame).toHaveAttribute(
    "src",
    "https://www.youtube-nocookie.com/embed/jb6QFHVHSok",
  );
  await expect(frame).toHaveAttribute("allowfullscreen", "");
  const before = (await frame.boundingBox())!;
  expect(before.width / before.height).toBeCloseTo(9 / 16, 2);
  expect(before.height).toBeGreaterThan(440);
  await frame.evaluate((element) =>
    element.setAttribute("data-test-player", "original"),
  );
  await viewer.getByRole("button", { name: "Maximise", exact: true }).click();
  const maximised = (await frame.boundingBox())!;
  expect(maximised.height).toBeGreaterThan(before.height * 1.15);
  expect(maximised.width / maximised.height).toBeCloseTo(9 / 16, 2);
  await expect(frame).toHaveAttribute("data-test-player", "original");
  await viewer.getByRole("button", { name: "Fullscreen", exact: true }).click();
  await expect
    .poll(async () => (await frame.boundingBox())?.width)
    .toBeGreaterThan(370);
  const fullscreen = (await frame.boundingBox())!;
  expect(fullscreen.width / fullscreen.height).toBeCloseTo(9 / 16, 2);
  expect(fullscreen.height).toBeGreaterThan(655);
  await expect(frame).toHaveAttribute("data-test-player", "original");
  await page.evaluate(() => document.exitFullscreen?.());
  await viewer.getByRole("button", { name: "Restore", exact: true }).click();
  expect((await frame.boundingBox())?.width).toBeCloseTo(before.width, 0);
  await viewer.getByRole("button", { name: "Close video" }).click();
  await expect(page.locator("iframe")).toHaveCount(0);
});

test("featured cards, media order, viewer controls and mapped audio use the same public series", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(HTMLMediaElement.prototype, "src", {
      get() {
        return this.dataset.testSrc ?? "";
      },
      set(value: string) {
        this.dataset.testSrc = value;
      },
      configurable: true,
    });
    HTMLMediaElement.prototype.load = function () {};
    HTMLMediaElement.prototype.play = function () {
      this.dispatchEvent(new Event("playing"));
      return Promise.resolve();
    };
    HTMLMediaElement.prototype.pause = function () {
      this.dispatchEvent(new Event("pause"));
    };
  });
  await page.route("https://www.youtube-nocookie.com/**", (r) =>
    r.fulfill({ body: "embed fixture" }),
  );
  await page.route("https://www.instagram.com/**", (r) =>
    r.fulfill({ body: "embed fixture" }),
  );
  await page.route("https://media.example.org/**", (r) =>
    r.request().url().endsWith("broken.png")
      ? r.abort()
      : r.fulfill({
          contentType: "image/png",
          body: Buffer.from(
            "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/nYUAAAAASUVORK5CYII=",
            "base64",
          ),
        }),
  );
  await page.goto("/");
  const featured = page.getByRole("region", {
    name: "Featured Highlights",
  });
  await expect(featured.locator(".media-directory-card")).toHaveCount(2);
  await expect(featured.getByText("Solo Series")).toBeVisible();
  const card = featured.getByRole("link", { name: /First festival/ });
  const url = await card.getAttribute("href");
  await card.click();
  await expect(page).toHaveURL(url!);
  await expect(
    page.getByRole("heading", { name: "4.10", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".library-video-card h3")).toHaveText(
    Array.from({ length: 5 }, (_, i) => `First festival · ${i + 1}`),
  );
  const explore = page.getByRole("region", { name: "Explore Further" });
  await expect(explore.getByRole("link")).toHaveCount(4);
  await expect(
    explore.getByRole("link", { name: "Dharma", exact: true }),
  ).not.toHaveAttribute("target", "_blank");
  const titled = explore.getByRole("link", {
    name: /^Swami.s discourse, an introduction/,
  });
  await expect(titled).toHaveAttribute("href", "https://example.com/discourse");
  await expect(titled).toHaveAttribute("target", "_blank");
  await expect(
    explore.getByRole("link", { name: /^example.org/ }),
  ).toHaveAttribute("href", "https://example.org/listen");
  await expect(page.locator(".audio-number")).toHaveText([
    "Enpani #4011",
    "Enpani #4009",
  ]);
  await page.getByRole("button", { name: "Play All EnPanis" }).click();
  const player = page.getByRole("complementary", { name: "Audio player" });
  await expect(
    player.getByRole("button", { name: "Pause audio" }),
  ).toBeVisible();
  await page
    .context()
    .route("https://example.com/discourse", (route) =>
      route.fulfill({ body: "External link fixture" }),
    );
  const newTab = page.waitForEvent("popup");
  await titled.click();
  const externalTab = await newTab;
  await externalTab.waitForLoadState();
  await expect(externalTab).toHaveURL("https://example.com/discourse");
  await externalTab.close();
  await expect(
    player.getByRole("button", { name: "Pause audio" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "View Image: First festival · 1" })
    .click();
  const viewer = page.getByRole("dialog");
  await expect(viewer.locator("img")).toBeVisible();
  await viewer.getByRole("button", { name: "Maximise" }).click();
  await expect(viewer).toHaveAttribute("data-maximized", "true");
  await viewer.getByRole("button", { name: "Restore" }).click();
  await viewer.getByRole("button", { name: "Close image" }).click();
  await page
    .getByRole("button", { name: "Watch Video: First festival · 2" })
    .click();
  await expect(viewer.locator("iframe")).toHaveClass("portrait-player");
  await viewer.getByRole("button", { name: "Close video" }).click();
  await expect(page.locator("iframe")).toHaveCount(0);
  await expect(player).toBeVisible();
  await expect(
    player.getByRole("button", { name: "Play audio" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Watch Video: First festival · 3" })
    .click();
  await expect(
    viewer.getByRole("link", { name: /Watch on Instagram/ }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("iframe")).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: /Open original media/ }),
  ).toBeVisible();
  await page.getByRole("link", { name: /Next: Third/ }).click();
  await expect(
    page.getByRole("heading", { name: "Third", level: 1 }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Previous: 4.10/ }),
  ).toBeVisible();
  await page.getByRole("link", { name: "View Entire Series" }).click();
  await expect(page.locator(".series-subgroup-grid li")).toHaveCount(1);
  await expect(
    page.getByRole("link", { name: "Explore Topic: 4.10" }),
  ).toBeVisible();
  await expect(
    page
      .getByRole("link", { name: "Explore Topic: 4.10" })
      .locator("..")
      .getByText("NEW", { exact: true }),
  ).toBeVisible();
  await page.goto("/about");
  await expect(
    page.getByRole("button", { name: "Watch Video: Fixture introduction" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Watch Video: Fixture introduction" })
    .click();
  const landscape = (await viewer.locator("iframe").boundingBox())!;
  expect(landscape.width / landscape.height).toBeCloseTo(16 / 9, 2);
  await viewer.getByRole("button", { name: "Close video" }).click();
});

test("public series follows worksheet changes without exposing hidden entries", async ({
  page,
  request,
}, info) => {
  const stage = process.env.ENPANI_FIXTURE_TRANSITION_FILE;
  test.skip(
    !stage || info.project.name !== "chromium",
    "Runs the shared writable fixture only once.",
  );
  await page.goto("/");
  const first = page
    .getByRole("region", { name: "Featured Highlights" })
    .getByRole("link", { name: /First festival/ });
  const firstPath = (await first.getAttribute("href"))!;
  const groupPath = firstPath.slice(0, firstPath.lastIndexOf("/"));
  const hiddenPath = `${groupPath}/second-${nameHash("second")}`;
  expect(await (await request.get(groupPath)).text()).not.toMatch(
    /Secret part title|secret\.mp4|Forbidden media fixture/,
  );
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain(
    hiddenPath,
  );
  const before = (await (await request.get("/api/library-status")).json())
    .revision;
  try {
    await writeFile(stage!, "publish");
    expect(
      (
        await request.post("/api/revalidate", {
          headers: {
            Authorization: "Bearer " + process.env.REVALIDATION_SECRET,
          },
        })
      ).ok(),
    ).toBe(true);
    await expect
      .poll(
        async () =>
          (await (await request.get("/api/library-status")).json()).revision,
      )
      .not.toBe(before);
    await page.goto(groupPath);
    const main = page.locator("main");
    await expect(
      main.getByRole("heading", { name: "Begin Your Journey" }),
    ).toBeVisible();
    await expect(
      main.getByRole("button", { name: "Watch Video: Festival welcome" }),
    ).toHaveCount(1);
    await expect(
      main.getByRole("link", { name: "Explore Topic: Third", exact: true }),
    ).toBeVisible();
    await expect(main).not.toContainText("Secret part title");
    await page.goto("/");
    const featured = page.getByRole("region", {
      name: "Featured Highlights",
    });
    await expect(featured.getByText("Third festival")).toBeVisible();
    await expect(featured.getByText("First festival")).toHaveCount(0);
    await expect(featured.getByText("Festival welcome")).toHaveCount(0);
    await featured.getByRole("link", { name: /Third festival/ }).click();
    await expect(page.getByText("Updated description")).toBeVisible();
    await expect(page.locator(".audio-number")).toHaveText([
      "Enpani #4009",
      "Enpani #4018",
    ]);
    await expect(page.getByRole("link", { name: /Next: 4.10/ })).toBeVisible();
    expect((await request.get(hiddenPath)).status()).toBe(404);
  } finally {
    await writeFile(stage!, "");
    await request.post("/api/revalidate", {
      headers: { Authorization: "Bearer " + process.env.REVALIDATION_SECRET },
    });
    await expect
      .poll(
        async () =>
          (await (await request.get("/api/library-status")).json()).revision,
      )
      .toBe(before);
  }
});

test("Margazhi presents sheet-driven thematic and sequential groups and a primary-only reference", async ({
  page,
  request,
}) => {
  await page.goto("/watch-discover");
  await page
    .getByRole("main")
    .getByRole("link", { name: /Margazhi with Andal/ })
    .click();
  const series = new URL(page.url()).pathname;
  const region = page.getByRole("main");
  await expect(
    region.locator(".collection-header .journey-new-badge"),
  ).toHaveCount(0);
  await expect(
    region.getByText("30 Pasurams • 30 Days of Divine Wisdom"),
  ).toBeVisible();
  await expect(region.getByText("With Andal as our guide,")).toBeVisible();
  await expect(
    region.getByRole("button", { name: "Watch Video: Introduction fixture" }),
  ).toHaveCount(1);
  await expect(
    region
      .getByRole("navigation", { name: "Experience the Spirit of Margazhi" })
      .getByText("Traditions fixture"),
  ).toBeVisible();
  await expect(
    region
      .getByRole("navigation", { name: "Thiruppavai – 30 Pasurams" })
      .getByRole("link"),
  ).toHaveCount(1);
  await region.getByRole("link", { name: /Thiruppavai 01/ }).click();
  await expect(
    page
      .getByRole("region", { name: "Pasuram Explanations" })
      .locator(".audio-number"),
  ).toHaveText("Enpani #4007");
  await expect(
    page.getByRole("region", { name: "Related EnPani Discourses" }),
  ).toHaveCount(0);
  expect(
    (
      await request.get(
        `${series}/thiruppavai-02-${nameHash("thiruppavai 02")}`,
      )
    ).status(),
  ).toBe(404);
});
