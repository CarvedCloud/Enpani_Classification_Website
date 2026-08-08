import Link from "next/link";

import type { Collection } from "@/lib/domain/collection";

export function CollectionCard({ collection }: { collection: Collection }) {
  return (
    <Link className="collection-card" href={`/collections/${collection.slug}`}>
      <span className="collection-card-mark" aria-hidden="true">
        ✦
      </span>
      <span className="collection-card-kicker">Curated journey</span>
      <span className="collection-card-title">{collection.name}</span>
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
