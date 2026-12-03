import Link from "next/link";

import type { Collection } from "@/lib/domain/collection";

export function CollectionCard({ collection }: { collection: Collection }) {
  return (
    <Link className="collection-card" href={`/collections/${collection.slug}`}>
      <span className="collection-card-mark" aria-hidden="true">
        ✦
      </span>
      <span className="collection-card-kicker">Curated journey</span>
      {collection.isNew ? <span className="journey-new-badge">NEW</span> : null}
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
