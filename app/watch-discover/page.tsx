import type { Metadata } from "next";
import { liveLibraryRepository } from "@/lib/data/live-library-repository";
import { groupVideos } from "@/lib/videos/sheet-videos";
import {
  FeaturedVideos,
  VideoGallery,
} from "@/components/videos/video-gallery";

export const metadata: Metadata = {
  title: "Watch & Discover",
  description: "Little glimpses into an ocean of wisdom",
};

export default async function WatchDiscoverPage() {
  const { videos = [] } = await liveLibraryRepository.get();
  const groups = groupVideos(videos)
    .map((group) => ({
      ...group,
      videos: group.videos.filter((v) => !v.featured),
    }))
    .filter((group) => group.videos.length);
  return (
    <main id="main-content" className="catalogue-page watch-discover-page">
      <header className="catalogue-hero">
        <h1 className="catalogue-title">Watch &amp; Discover</h1>
        <p className="catalogue-intro">
          Little glimpses into an ocean of wisdom
        </p>
      </header>
      <FeaturedVideos videos={videos} />
      {groups.map((group) => (
        <section className="video-directory-section" key={group.key}>
          <h2 className="section-heading">{group.name}</h2>
          <VideoGallery videos={group.videos} />
        </section>
      ))}
      {!videos.length && (
        <p className="empty-state">
          Videos will appear here as they are published.
        </p>
      )}
    </main>
  );
}
