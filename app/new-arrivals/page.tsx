import type { Metadata } from "next";

import { AudioList } from "@/components/taxonomy/audio-list";
import {
  getNewArrivals,
  NEW_ARRIVALS_LIMIT,
} from "@/lib/catalogue/new-arrivals";
import { liveLibraryRepository } from "@/lib/data/live-library-repository";

export const metadata: Metadata = {
  title: "New Arrivals",
  description: "Explore the latest Enpanis added to the live catalogue.",
};

export default async function NewArrivalsPage() {
  const { audios } = await liveLibraryRepository.get();
  const newArrivals = getNewArrivals(audios);

  return (
    <main id="main-content" className="catalogue-page new-arrivals-page">
      <header className="catalogue-hero">
        <p className="eyebrow">Recently added to the library</p>
        <h1 className="catalogue-title">New arrivals</h1>
        <p className="catalogue-intro">
          The latest {NEW_ARRIVALS_LIMIT} Enpanis from the current live
          catalogue, with the highest Enpani numbers first.
        </p>
      </header>

      <section
        className="taxonomy-audio-section"
        aria-labelledby="new-arrivals-heading"
      >
        <div className="directory-heading-row">
          <h2 id="new-arrivals-heading" className="section-heading">
            Latest Enpanis
          </h2>
          <p className="directory-count">{newArrivals.length} audios</p>
        </div>
        <AudioList audios={newArrivals} firstItemNumber={1} showTaxonomy />
      </section>
    </main>
  );
}
