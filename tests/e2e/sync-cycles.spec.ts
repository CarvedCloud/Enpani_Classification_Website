import { expect, test } from "@playwright/test";

test("successful production snapshots remain reconciled across three cache intervals", async ({
  page,
}) => {
  test.skip(
    !process.env.ENPANI_CACHE_CYCLES,
    "Opt-in, three five-minute production-cache observations.",
  );
  test.setTimeout(1_000_000);
  const paths = [
    "the-art-of-spiritual-growth-je0cdq",
    "the-art-of-making-good-things-happen-1tbuoar",
  ];
  const status = async () =>
    (await page.request.get("/api/library-status")).json();
  let previous = await status();
  for (let cycle = 1; cycle <= 3; cycle++) {
    await page.waitForTimeout(300_000);
    await status(); // Stale-while-revalidate: initiate regeneration, don't assume it finished.
    await expect
      .poll(async () => (await status()).syncedAt, {
        timeout: 15000,
        intervals: [500, 1000],
      })
      .not.toBe(previous.syncedAt);
    const current = await status();
    expect(current.syncedAt > previous.syncedAt).toBe(true);
    const concurrent = await Promise.all(Array.from({ length: 8 }, status));
    expect(concurrent.every((s) => s.syncedAt >= current.syncedAt)).toBe(true);
    for (const path of paths) {
      await page.goto(`/collections/${path}`);
      const part = (name: string) =>
        page
          .locator(".collection-part")
          .filter({ has: page.getByRole("heading", { name, exact: true }) });
      if (path.includes("spiritual"))
        await expect(
          part("In His Hands – Faith and Surrender").locator(".audio-number"),
        ).toHaveCount(11);
      else {
        await expect(
          part("Completing What We Begin").locator(".audio-number"),
        ).toHaveCount(7);
        await expect(
          part("Effort, Grace and the True Meaning of Success").locator(
            ".audio-number",
          ),
        ).toHaveCount(8);
        await expect(part("Overcoming Obstacles and Failures")).toContainText(
          "Enpani #3997",
        );
      }
    }
    await page.goto("/new-arrivals");
    const numbers = (await page.locator(".audio-number").allTextContents()).map(
      (label) => Number(label.match(/#(\d+)/)?.[1]),
    );
    expect(new Set(numbers).size).toBe(20);
    expect(numbers).toEqual([...numbers].sort((a, b) => b - a));
    console.info(
      `Cache cycle ${cycle}: ${current.syncedAt}; revision ${current.revision}; affected parts 11/7/8, #3997 present, latest #${numbers[0]}.`,
    );
    previous = current;
  }
});
