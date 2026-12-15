import "server-only";

import { getYouTubeVideoId } from "@/lib/audio/source-utils";
import { publicMediaGroups, type SheetMedia } from "./sheet-media";
import type { SheetVideo, VideoSource } from "./sheet-videos";

export async function readYouTubeAspectRatio(
  id: string,
  signal: AbortSignal,
  request = fetch,
) {
  if (!/^[\w-]{11}$/.test(id) || signal.aborted) return;
  const url = new URL("https://www.youtube.com/oembed");
  // Watch-form oEmbed can return stock landscape dimensions even for Shorts.
  url.searchParams.set("url", `https://www.youtube.com/shorts/${id}`);
  url.searchParams.set("format", "json");
  try {
    const response = await request(url, {
      next: { revalidate: 86400 },
      redirect: "error",
      signal,
    });
    if (!response.ok) return;
    const { width, height } = await response.json();
    if (
      !Number.isInteger(width) ||
      !Number.isInteger(height) ||
      width <= 0 ||
      height <= 0 ||
      width > 10000 ||
      height > 10000
    )
      return;
    const ratio = width / height;
    // Stock landscape dimensions do not override an explicit Shorts hint.
    if (Math.abs(ratio - 16 / 9) < 0.02) return;
    // oEmbed rounds its pixel dimensions. Restore the common portrait ratio.
    return Math.abs(ratio - 9 / 16) < 0.005 ? 9 / 16 : ratio;
  } catch {
    // Provider failures must not turn a successful Sheet import into a failure.
  }
}

export async function enrichYouTubeOrientation(
  media: SheetMedia,
  videos: readonly SheetVideo[],
) {
  const sources = media.modern
    ? publicMediaGroups(media.groups).flatMap((group) => [
        ...group.assets,
        ...group.subgroups.flatMap((item) => item.assets),
      ])
    : videos.filter((entry) => !entry.hidden).map((entry) => entry.video);
  const byId = new Map<string, VideoSource[]>();
  for (const source of sources) {
    if (source.kind !== "youtube") continue;
    const id = getYouTubeVideoId(source.url);
    if (!id) continue;
    const entries = byId.get(id);
    if (entries) entries.push(source);
    else byId.set(id, [source]);
  }
  if (!byId.size) return;

  // One shared deadline keeps the existing workbook refresh bounded as the
  // library grows. Cached lookups are reused on subsequent refreshes.
  const deadline = AbortSignal.timeout(2500);
  const remaining = byId.entries();
  await Promise.all(
    Array.from({ length: Math.min(6, byId.size) }, async () => {
      while (!deadline.aborted) {
        const entry = remaining.next();
        if (entry.done) break;
        const [id, sources] = entry.value;
        const ratio = await readYouTubeAspectRatio(id, deadline);
        if (ratio) for (const source of sources) source.aspectRatio = ratio;
      }
    }),
  );
}
