import Link from "next/link";
import type { SheetVideo } from "@/lib/videos/sheet-videos";
import { VideoCard } from "./video-card";

export function VideoGallery({
  videos,
  compact = false,
  showGroup = false,
}: {
  videos: readonly SheetVideo[];
  compact?: boolean;
  showGroup?: boolean;
}) {
  return (
    <div
      className={
        compact ? "library-video-grid compact-video-grid" : "library-video-grid"
      }
    >
      {videos.map((entry) => (
        <VideoCard key={entry.id} entry={entry} group={showGroup} />
      ))}
    </div>
  );
}

export function FeaturedVideos({
  videos,
  home = false,
}: {
  videos: readonly SheetVideo[];
  home?: boolean;
}) {
  const featured = videos.filter((video) => video.featured && !video.hidden);
  if (!featured.length) return null;
  return (
    <section
      className={
        home
          ? "featured-section home-featured-videos"
          : "video-directory-section"
      }
      aria-labelledby="featured-videos"
    >
      <div className="directory-heading-row">
        <h2 className="section-heading" id="featured-videos">
          Featured Videos
        </h2>
        {home && (
          <Link className="video-directory-link" href="/watch-discover">
            View All Videos
          </Link>
        )}
      </div>
      <VideoGallery videos={featured} compact={home} showGroup />
    </section>
  );
}
