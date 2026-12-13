import { expect, test } from "@playwright/test";
import { writeFile } from "node:fs/promises";

test.skip(
  process.env.ENPANI_MEDIA_FIXTURE !== "1",
  "Requires the revised workbook fixture.",
);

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
    name: "Featured in Watch & Discover",
  });
  await expect(featured.locator(".media-directory-card")).toHaveCount(2);
  await expect(featured.getByText("Solo Series")).toBeVisible();
  const card = featured.getByRole("link", { name: /First festival/ });
  const url = await card.getAttribute("href");
  await card.click();
  await expect(page).toHaveURL(url!);
  await expect(
    page.getByRole("heading", { name: "First festival", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".library-video-card h3")).toHaveText(
    Array.from({ length: 5 }, (_, i) => `First festival · ${i + 1}`),
  );
  await expect(
    page.getByRole("link", { name: /^Explore related content/ }),
  ).toHaveCount(2);
  await expect(page.locator(".audio-number")).toHaveText([
    "Enpani #4011",
    "Enpani #4009",
  ]);
  await page.getByRole("button", { name: "Play All Enpanis" }).click();
  const player = page.getByRole("complementary", { name: "Audio player" });
  await expect(
    player.getByRole("button", { name: "Pause audio" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Enlarge First festival · 1" })
    .click();
  const viewer = page.getByRole("dialog");
  await expect(viewer.locator("img")).toBeVisible();
  await viewer.getByRole("button", { name: "Maximise" }).click();
  await expect(viewer).toHaveAttribute("data-maximized", "true");
  await viewer.getByRole("button", { name: "Restore" }).click();
  await viewer.getByRole("button", { name: "Close image" }).click();
  await page.getByRole("button", { name: "Play First festival · 2" }).click();
  await expect(viewer.locator("iframe")).toHaveClass("portrait-player");
  await viewer.getByRole("button", { name: "Close video" }).click();
  await expect(page.locator("iframe")).toHaveCount(0);
  await expect(player).toBeVisible();
  await expect(
    player.getByRole("button", { name: "Play audio" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Play First festival · 3" }).click();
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
    page.getByRole("heading", { name: "Third festival", level: 1 }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Previous: 4.10/ }),
  ).toBeVisible();
  await page.getByRole("link", { name: "View Entire Series" }).click();
  await expect(page.locator(".media-series-list li")).toHaveCount(2);
  await page.goto("/about");
  await expect(
    page.getByRole("button", { name: "Play Fixture introduction" }),
  ).toBeVisible();
});

test("hidden media routes, worksheet reordering and publication transitions", async ({
  page,
  request,
  baseURL,
  isMobile,
}) => {
  const stage = process.env.ENPANI_FIXTURE_TRANSITION_FILE;
  test.skip(
    !stage || isMobile,
    "Runs the shared writable fixture once, on desktop.",
  );
  await page.goto("/search");
  const search = page.getByRole("searchbox");
  await search.fill("private preview");
  await search.press("Enter");
  await page
    .getByLabel("Preview password")
    .fill(process.env.PRIVATE_PREVIEW_PASSWORD!);
  await page.getByRole("button", { name: "Enter Preview" }).click();
  await page.getByRole("button", { name: "Private Preview" }).click();
  await page.getByRole("link", { name: "Hidden Videos", exact: true }).click();
  await page.getByRole("link", { name: /Archive/ }).click();
  const privateGroup = new URL(page.url()).pathname;
  expect((await request.get(privateGroup)).status()).toBe(404);
  expect(
    (
      await request.get(
        privateGroup.replace("/private-preview/media", "/watch-discover"),
      )
    ).status(),
  ).toBe(404);
  await page.getByRole("link", { name: "Secret Topic" }).click();
  await expect(
    page.getByRole("heading", { name: "Unpublished root", level: 1 }),
  ).toBeVisible();
  expect(
    (await page.request.get(new URL(page.url()).pathname)).headers()[
      "cache-control"
    ],
  ).toContain("no-store");
  await page.getByRole("link", { name: "Hidden Videos", exact: true }).click();
  await page.getByRole("link", { name: /Festival/ }).click();
  await page.getByRole("link", { name: "Second" }).click();
  await expect(
    page.getByRole("heading", { name: "Secret part title", level: 1 }),
  ).toBeVisible();
  const hiddenUrl = new URL(page.url()).pathname.replace(
    "/private-preview/media",
    "/watch-discover",
  );
  expect((await request.get(hiddenUrl)).status()).toBe(404);
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain(
    hiddenUrl,
  );
  const before = await (await request.get("/api/library-status")).json();
  try {
    await writeFile(stage!, "publish");
    const sync = await page.request.post("/api/private-preview/sync", {
      headers: { Origin: baseURL! },
    });
    expect(sync.status()).toBe(200);
    await expect
      .poll(
        async () =>
          (await (await request.get("/api/library-status")).json()).revision,
      )
      .not.toBe(before.revision);
    await page.goto("/");
    await expect(
      page
        .getByRole("region", { name: "Featured in Watch & Discover" })
        .getByText("Third festival"),
    ).toBeVisible();
    await expect(
      page
        .getByRole("region", { name: "Featured in Watch & Discover" })
        .getByText("First festival"),
    ).toHaveCount(0);
    await page.getByRole("link", { name: /Third festival/ }).click();
    await expect(page.getByText("Updated description")).toBeVisible();
    await expect(page.locator(".audio-number")).toHaveText([
      "Enpani #4009",
      "Enpani #4018",
    ]);
    await expect(page.getByRole("link", { name: /Next: 4.10/ })).toBeVisible();
    expect((await request.get(hiddenUrl)).status()).toBe(404);
    await page.getByRole("button", { name: "Private Preview" }).click();
    await page.getByRole("button", { name: "Exit Preview" }).click();
    await expect(page.getByText("Preview Mode", { exact: true })).toHaveCount(
      0,
    );
    expect((await page.request.get(privateGroup)).status()).toBe(404);
  } finally {
    await writeFile(stage!, "");
  }
});
