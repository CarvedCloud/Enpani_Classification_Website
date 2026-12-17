import { notFound } from "next/navigation";
import { MediaDetail } from "@/components/videos/media-detail";
import { liveLibraryRepository } from "@/lib/data/live-library-repository";
import { locateMedia } from "@/lib/videos/sheet-media";
import { mediaLabels } from "@/lib/videos/media-labels";

export const dynamic = "force-dynamic";

async function publicMedia(params: Promise<{ mediaPath: string[] }>) {
  const [{ mediaPath }, library] = await Promise.all([
    params,
    liveLibraryRepository.get(),
  ]);
  if (mediaPath.length > 2) notFound();
  const found = locateMedia(
    library.media?.groups ?? [],
    mediaPath[0]!,
    mediaPath[1],
  );
  if (!found) notFound();
  return { ...found, audios: library.audios };
}

export async function generateMetadata({
  params,
}: PageProps<"/watch-discover/[...mediaPath]">) {
  const { item } = await publicMedia(params);
  return {
    title: `${item.name} · ${mediaLabels.directory}`,
    description: item.description ?? item.subtitle,
  };
}

export default async function MediaPage({
  params,
}: PageProps<"/watch-discover/[...mediaPath]">) {
  const { group, item, audios } = await publicMedia(params);
  return <MediaDetail group={group} item={item} catalogue={audios} />;
}
