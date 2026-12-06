import { expect, test } from "@playwright/test";

test("journeys retain mappings, overview links and legacy URLs", async ({
  page,
}) => {
  await page.goto("/collections/the-art-of-a-beautiful-family-1rpyz9s");
  // Legacy slugs are resolved from their base title even if old metadata differs.
  await expect(
    page.getByRole("heading", {
      name: "The Art of a Beautiful Family",
      level: 1,
    }),
  ).toBeVisible();
  await expect(page.locator(".collection-part")).toHaveCount(6);
  await expect(
    page.getByRole("button", { name: "Play Entire Journey", exact: true }),
  ).toBeEnabled();
  const overview = page.getByRole("navigation", { name: "Journey Overview" });
  await expect(overview.getByRole("link")).toHaveCount(6);
  await overview.getByRole("link").last().click();
  await expect(page).toHaveURL(/#part-/);
  await expect(page.locator(".collection-part h2").last()).not.toHaveText(
    /^\d+\./,
  );
  await page
    .getByRole("link", { name: "Back to Journey Overview" })
    .last()
    .click();
  await expect(page).toHaveURL(/#journey-overview$/);
  await page.goto("/collections");
  await page.getByRole("link", { name: /The Art of Spiritual Growth/ }).click();
  await expect(page.locator(".collection-part")).toHaveCount(10);
  await expect(
    page.locator(".collection-header .collection-subtitle"),
  ).toHaveText("The Journey Within – From Shravanam to Kainkaryam");
  await expect(page.locator(".taxonomy-audio-item").first()).toBeVisible();
});

test("journey controller persists across navigation and embeds video without competing players", async ({
  page,
}) => {
  // Provider/transport integration with deterministic media APIs. This does not
  // claim remote audibility or YouTube playback permission on a real device.
  await page.addInitScript(() => {
    Object.defineProperty(HTMLMediaElement.prototype, "src", {
      get() {
        return this.dataset.testSrc ?? "";
      },
      set(value) {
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
    Object.defineProperty(HTMLMediaElement.prototype, "duration", {
      get() {
        return 120;
      },
      configurable: true,
    });
    (window as unknown as { YT: unknown }).YT = {
      Player: class {
        frame: HTMLIFrameElement;
        options: { events: Record<string, (event: unknown) => void> };
        constructor(
          element: HTMLElement,
          options: {
            videoId: string;
            events: Record<string, (event: unknown) => void>;
          },
        ) {
          this.options = options;
          this.frame = document.createElement("iframe");
          this.frame.title = "EnPani video";
          this.frame.src = `https://www.youtube-nocookie.com/embed/${options.videoId}`;
          element.replaceWith(this.frame);
          queueMicrotask(() => options.events.onReady!({ target: this }));
        }
        playVideo() {
          this.options.events.onStateChange!({ data: 1 });
        }
        pauseVideo() {
          this.options.events.onStateChange!({ data: 2 });
        }
        getCurrentTime() {
          return 5;
        }
        getDuration() {
          return 120;
        }
        seekTo() {}
        setVolume() {}
        setPlaybackRate() {}
        destroy() {
          this.frame.remove();
        }
      },
    };
  });
  await page.route("**/embed/**", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: "<html><body>Test video transport</body></html>",
    }),
  );
  await page.goto("/collections");
  await page
    .getByRole("link", { name: /The Art of a Beautiful Family/ })
    .click();
  await page
    .getByRole("button", { name: "Play Entire Journey", exact: true })
    .click();
  const player = page.getByRole("complementary", { name: "Audio player" });
  await expect(player).toBeVisible();
  await expect(page.locator("[data-playing=true]")).toHaveCount(1);
  const menuButton = page.getByRole("button", { name: "Open navigation" });
  if (await menuButton.isVisible()) {
    await menuButton.click();
    await expect(page.locator(".global-player")).toHaveAttribute("inert", "");
    await page
      .getByRole("dialog")
      .getByRole("button", { name: /Collections/ })
      .click();
    await page.keyboard.press("Escape");
    await expect(page.locator(".global-player")).not.toHaveAttribute(
      "inert",
      "",
    );
  } else {
    await page.getByRole("button", { name: /^Collections/ }).hover();
    await expect(page.getByLabel("Browse collections")).toBeVisible();
    await page.keyboard.press("Escape");
  }
  await expect(
    player.getByRole("button", { name: "Pause audio" }),
  ).toBeVisible();
  await page.locator("#journey-overview a").last().click();
  await expect(
    player.getByRole("button", { name: "Pause audio" }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Read Summary", exact: true })
    .first()
    .click();
  await expect(player).toBeVisible();
  await player.getByRole("button", { name: "Stop audio" }).click();
  await expect(player).toContainText("Stopped");
  await player.getByRole("button", { name: "Close audio player" }).click();
  await expect(player).not.toBeVisible();
  await page.goto("/");
  await page.getByRole("link", { name: "View Enpani" }).first().click();
  await page.getByRole("button", { name: "Play video", exact: true }).click();
  await expect(page.locator(".journey-video-host iframe")).toHaveAttribute(
    "src",
    "https://www.youtube-nocookie.com/embed/Ev8glKNEs5M",
  );
  await expect(
    player.getByRole("button", { name: "Pause audio" }),
  ).toBeVisible();
  await player.getByRole("button", { name: "Stop audio" }).click();
  await expect(page.locator("iframe")).toHaveCount(0);
});
