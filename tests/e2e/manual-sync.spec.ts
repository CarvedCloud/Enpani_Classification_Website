import { expect, test } from "@playwright/test";
import { writeFile } from "node:fs/promises";

test("private Sync Now publishes a fresh snapshot, but a source failure keeps the last good timestamp", async ({
  page,
  request,
  baseURL,
}) => {
  const stage = process.env.ENPANI_FIXTURE_TRANSITION_FILE;
  test.skip(!stage, "Requires the isolated workbook fixture server.");
  const endpoint = "/api/private-preview/sync";
  expect(
    (await request.post(endpoint, { headers: { Origin: baseURL! } })).status(),
  ).toBe(401);
  const status = async () =>
    await (await request.get("/api/library-status")).json();
  const initial = await status();
  try {
    await page.goto("/search");
    const search = page.getByRole("searchbox");
    await search.fill("private preview");
    await search.press("Enter");
    await page
      .getByLabel("Preview password")
      .fill(process.env.PRIVATE_PREVIEW_PASSWORD!);
    await page.getByRole("button", { name: "Enter Preview" }).click();
    await page.getByRole("button", { name: "Private Preview" }).click();
    await page.getByRole("link", { name: "Hidden Curated Journeys" }).click();
    await writeFile(stage!, "publish");
    await page.getByRole("button", { name: "Sync Now" }).click();
    await expect(
      page.getByText("Both worksheets synced successfully."),
    ).toBeVisible();
    await expect
      .poll(async () => (await status()).revision)
      .not.toBe(initial.revision);
    const updated = await status();
    expect(updated.syncedAt > initial.syncedAt).toBe(true);
    expect(
      (
        await page.request.post(endpoint, { headers: { Origin: baseURL! } })
      ).status(),
    ).toBe(429);
    await writeFile(stage!, "fail");
    await request.post("/api/revalidate", {
      headers: { Authorization: "Bearer " + process.env.REVALIDATION_SECRET },
    });
    await expect.poll(async () => (await status()).syncWarning).toBeTruthy();
    expect((await status()).syncedAt).toBe(updated.syncedAt);
  } finally {
    await writeFile(stage!, "");
  }
});
