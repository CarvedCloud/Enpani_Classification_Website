import type { Metadata } from "next";
import { liveLibraryRepository } from "@/lib/data/live-library-repository";
import { groupVideos } from "@/lib/videos/sheet-videos";
import { mediaLabels } from "@/lib/videos/media-labels";
import {
  FeaturedMedia,
  MediaGroupDirectory,
} from "@/components/videos/media-directory";
import {
  FeaturedVideos,
  VideoGallery,
} from "@/components/videos/video-gallery";

export const metadata: Metadata = {
  title: mediaLabels.directory,
  description: "Little glimpses into an ocean of wisdom",
};

export default async function WatchDiscoverPage() {
  const { videos = [], media } = await liveLibraryRepository.get();
  const groups = groupVideos(videos)
    .map((group) => ({
      ...group,
      videos: group.videos.filter((v) => !v.featured),
    }))
    .filter((group) => group.videos.length);
  return (
    <main id="main-content" className="catalogue-page watch-discover-page">
      <header className="catalogue-hero">
        <h1 className="catalogue-title">{mediaLabels.directory}</h1>
        <p className="catalogue-intro">
          Little glimpses into an ocean of wisdom
        </p>
      </header>
      {media?.modern ? (
        <>
          <FeaturedMedia groups={media.groups} />
          {media.groups.length > 0 && (
            <section
              className="video-directory-section"
              aria-labelledby="media-directory-heading"
            >
              <h2 className="section-heading" id="media-directory-heading">
                {mediaLabels.series}
              </h2>
              <MediaGroupDirectory groups={media.groups} />
            </section>
          )}
        </>
      ) : (
        <>
          <FeaturedVideos videos={videos} />
          {groups.map((group) => (
            <section className="video-directory-section" key={group.key}>
              <h2 className="section-heading">{group.name}</h2>
              <VideoGallery videos={group.videos} />
            </section>
          ))}
        </>
      )}
      {!(media?.modern ? media.groups.length : videos.length) && (
        <p className="empty-state">Media yet to be added</p>
      )}
    </main>
  );
}
