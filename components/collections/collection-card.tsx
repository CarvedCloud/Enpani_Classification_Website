import Link from "next/link";

import type { Collection } from "@/lib/domain/collection";
import { journeyBadge } from "@/lib/collections/journey-status";
import { JourneyStatusMarker } from "./journey-status-marker";

export function CollectionCard({
  collection,
  preview = false,
}: {
  collection: Collection;
  preview?: boolean;
}) {
  const badge =
    journeyBadge[collection.status ?? (collection.isNew ? "new" : "regular")];
  return (
    <Link
      className="collection-card"
      href={
        preview
          ? `/private-preview/journeys/${collection.slug}`
          : `/collections/${collection.slug}`
      }
      prefetch={preview ? false : undefined}
    >
      <span className="collection-card-mark" aria-hidden="true">
        ✦
      </span>
      <span className="collection-card-kicker">Curated journey</span>
      <JourneyStatusMarker label={badge} />
      <span className="collection-card-title">{collection.name}</span>
      {collection.subtitle ? (
        <span className="collection-subtitle">{collection.subtitle}</span>
      ) : null}
      {collection.description ? (
        <span className="collection-card-description">
          {collection.description}
        </span>
      ) : null}
      <span className="collection-card-meta">
        {collection.parts.length} parts
      </span>
    </Link>
  );
}
