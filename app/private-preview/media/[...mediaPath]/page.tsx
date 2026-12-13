import { notFound } from "next/navigation";
import { MediaDetail } from "@/components/videos/media-detail";
import { previewLibrary } from "@/lib/preview/access";
import { locateMedia } from "@/lib/videos/sheet-media";

export default async function PreviewMediaPage({
  params,
}: PageProps<"/private-preview/media/[...mediaPath]">) {
  const [library, { mediaPath }] = await Promise.all([
    previewLibrary(),
    params,
  ]);
  if (mediaPath.length > 2) notFound();
  const found = locateMedia(
    library.media?.groups ?? [],
    mediaPath[0]!,
    mediaPath[1],
  );
  if (!found) notFound();
  return (
    <MediaDetail
      group={found.group}
      item={found.item}
      catalogue={library.audios}
      preview
    />
  );
}
