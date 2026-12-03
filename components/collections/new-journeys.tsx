import type { Collection } from "@/lib/domain/collection";
import { CollectionCard } from "./collection-card";

export function NewJourneys({
  collections,
}: {
  collections: readonly Collection[];
}) {
  const journeys = collections.filter((c) => c.isNew);
  if (!journeys.length) return null;
  return (
    <section
      className="new-journeys-section"
      aria-labelledby="new-journeys-heading"
    >
      <h2 id="new-journeys-heading" className="section-heading">
        New Journeys to Explore
      </h2>
      <p className="section-copy">
        Discover our latest curated listening journeys.
      </p>
      <div className="collection-grid">
        {journeys.map((collection) => (
          <CollectionCard key={collection.id} collection={collection} />
        ))}
      </div>
    </section>
  );
}
