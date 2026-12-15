import { describe, expect, it, vi } from "vitest";
import { getYouTubeVideoId } from "@/lib/audio/source-utils";
import { videoSource } from "@/lib/videos/sheet-videos";
import { readYouTubeAspectRatio } from "@/lib/videos/youtube-orientation";

const id = "jb6QFHVHSok";
const signal = new AbortController().signal;

describe("YouTube multimedia orientation", () => {
  it.each([
    [`https://www.youtube.com/watch?v=${id}&utm_source=test`, false],
    [`https://www.youtube.com/shorts/${id}`, true],
    [`https://youtu.be/${id}?si=test`, false],
  ])("normalizes %s and uses the same portrait metadata", async (url, hint) => {
    const fetchMetadata = vi
      .fn<typeof fetch>()
      .mockResolvedValue(Response.json({ width: 113, height: 200 }));
    expect(videoSource(url)).toMatchObject({
      embed: `https://www.youtube-nocookie.com/embed/${id}`,
      portrait: hint,
    });
    expect(
      await readYouTubeAspectRatio(
        getYouTubeVideoId(url)!,
        signal,
        fetchMetadata,
      ),
    ).toBe(9 / 16);
    const endpoint = fetchMetadata.mock.calls[0]?.[0] as URL;
    expect(endpoint.origin + endpoint.pathname).toBe(
      "https://www.youtube.com/oembed",
    );
    expect(endpoint.searchParams.get("url")).toBe(
      `https://www.youtube.com/shorts/${id}`,
    );
  });

  it.each([
    [200, 113, undefined], // YouTube's ambiguous default
    [200, 200, 1],
    [200, 150, 4 / 3],
    [0, 1, undefined],
    ["113", "200", undefined],
  ])("handles oEmbed dimensions %s by %s", async (width, height, ratio) => {
    expect(
      await readYouTubeAspectRatio(id, signal, async () =>
        Response.json({ width, height }),
      ),
    ).toBe(ratio);
  });

  it("ignores unavailable metadata, invalid IDs and expired lookups", async () => {
    expect(
      await readYouTubeAspectRatio(
        id,
        signal,
        async () => new Response(null, { status: 404 }),
      ),
    ).toBeUndefined();
    expect(
      await readYouTubeAspectRatio(id, signal, async () => {
        throw new Error("network is unavailable");
      }),
    ).toBeUndefined();
    const fetchMetadata = vi.fn();
    await readYouTubeAspectRatio("https://example.com", signal, fetchMetadata);
    await readYouTubeAspectRatio(id, AbortSignal.abort(), fetchMetadata);
    expect(fetchMetadata).not.toHaveBeenCalled();
  });
});
