import { notFound } from "next/navigation";
import { JourneyDetail } from "@/components/collections/journey-detail";
import { findCollectionBySlug } from "@/lib/collections/collection-names";
import { previewLibrary } from "@/lib/preview/access";

export default async function PreviewJourneyPage({
  params,
}: {
  params: Promise<{ collectionSlug: string }>;
}) {
  const [{ collectionSlug }, data] = await Promise.all([
    params,
    previewLibrary(),
  ]);
  const journey = findCollectionBySlug(data.collections, collectionSlug);
  if (!journey) notFound();
  return <JourneyDetail collection={journey} catalogue={data.audios} preview />;
}
