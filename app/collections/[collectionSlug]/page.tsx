import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { findCollectionBySlug } from "@/lib/collections/collection-names";
import { JourneyDetail } from "@/components/collections/journey-detail";
import { liveLibraryRepository } from "@/lib/data/live-library-repository";

type CollectionPageProps = {
  params: Promise<{ collectionSlug: string }>;
};

export async function generateMetadata({
  params,
}: CollectionPageProps): Promise<Metadata> {
  const { collectionSlug } = await params;
  const { collections } = await liveLibraryRepository.get();
  const collection = findCollectionBySlug(collections, collectionSlug);

  return collection
    ? {
        title: collection.name,
        description:
          collection.description ??
          `Explore the ${collection.name} collection.`,
      }
    : {};
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const { collectionSlug } = await params;
  const library = await liveLibraryRepository.get();
  const collection = findCollectionBySlug(library.collections, collectionSlug);

  if (!collection) notFound();
  if (collection.slug !== collectionSlug)
    permanentRedirect(`/collections/${collection.slug}`);

  return <JourneyDetail collection={collection} catalogue={library.audios} />;
}
