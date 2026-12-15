import { expect, test } from "@playwright/test";
import { writeFile } from "node:fs/promises";

test("Home and About link to the official discourses in a separate tab", async ({
  page,
}) => {
  for (const path of ["/", "/about"]) {
    await page.goto(path);
    const invitation = page.getByRole("region", {
      name: "Continue Your Spiritual Journey",
    });
    await expect(
      invitation
        .getByRole("img", { includeHidden: true })
        .or(invitation.locator("img"))
        .first(),
    ).toBeVisible();
    const button = invitation.getByRole("link", {
      name: /Explore More Discourses/,
    });
    await expect(button).toHaveAttribute(
      "href",
      "https://velukkudidiscourses.com/",
    );
    await expect(button).toHaveAttribute("target", "_blank");
    await expect(
      page
        .locator("footer")
        .getByRole("link", { name: "Swami's Official Discourses Website" }),
    ).toHaveAttribute("target", "_blank");
  }
});

test("retired editorial routes are closed and the phrase is an ordinary search", async ({
  page,
  request,
}) => {
  expect((await request.get("/private-preview")).status()).toBe(404);
  expect(
    (await request.post("/api/private-preview", { data: {} })).status(),
  ).toBe(404);
  expect((await request.post("/api/private-preview/sync")).status()).toBe(404);
  await page.goto("/search");
  const search = page.getByRole("searchbox");
  await search.fill("private preview");
  await search.press("Enter");
  await expect
    .poll(() => new URL(page.url()).searchParams.get("q"))
    .toBe("private preview");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("the last successful snapshot survives a source failure and then recovers", async ({
  request,
  page,
}, info) => {
  const stage = process.env.ENPANI_FIXTURE_TRANSITION_FILE;
  test.skip(
    !stage || info.project.name !== "chromium",
    "Uses the isolated, writable workbook fixture once.",
  );
  const status = async () => (await request.get("/api/library-status")).json();
  const refresh = async () => {
    expect(
      (
        await request.post("/api/revalidate", {
          headers: {
            Authorization: "Bearer " + process.env.REVALIDATION_SECRET,
          },
        })
      ).ok(),
    ).toBe(true);
  };
  const before = await status();
  try {
    await writeFile(stage!, "fail");
    await refresh();
    for (let i = 0; i < 3; i++) expect(await status()).toEqual(before);
    await page.goto("/about");
    await expect(page.locator(".last-synced")).toContainText("Last updated:");
    await expect(page.locator(".last-synced time")).toHaveAttribute(
      "datetime",
      before.syncedAt,
    );
    await expect(page.locator("footer")).not.toContainText(
      /failed|delayed|retry/i,
    );
    await writeFile(stage!, "publish");
    await refresh();
    await expect
      .poll(async () => (await status()).syncedAt)
      .not.toBe(before.syncedAt);
    expect(await status()).not.toHaveProperty("syncWarning");
  } finally {
    await writeFile(stage!, "");
    await refresh();
    await expect
      .poll(async () => (await status()).revision)
      .toBe(before.revision);
  }
});
