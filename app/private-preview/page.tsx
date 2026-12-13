import { CollectionCard } from "@/components/collections/collection-card";
import { VideoGallery } from "@/components/videos/video-gallery";
import { previewLibrary } from "@/lib/preview/access";
import { groupVideos } from "@/lib/videos/sheet-videos";
import { SyncNow } from "@/components/preview/sync-now";
import { MediaGroupDirectory } from "@/components/videos/media-directory";

export default async function PreviewPage() {
  const { collections, videos, media } = await previewLibrary();
  return (
    <main id="main-content" className="catalogue-page">
      <header className="catalogue-hero">
        <h1 className="catalogue-title">Private Preview</h1>
        <p className="catalogue-intro">
          Review unpublished journeys and media. Previewing does not change the
          worksheet or publish content.
        </p>
      </header>
      <SyncNow />
      <section
        id="hidden-journeys"
        className="video-directory-section"
        aria-labelledby="hidden-journeys-title"
      >
        <h2 className="section-heading" id="hidden-journeys-title">
          Hidden Curated Journeys
        </h2>
        {collections.length ? (
          <div className="collection-grid">
            {collections.map((collection) => (
              <CollectionCard
                key={collection.id}
                collection={collection}
                preview
              />
            ))}
          </div>
        ) : (
          <p className="empty-state">
            No hidden journeys are in the current snapshot.
          </p>
        )}
      </section>
      <section
        id="hidden-videos"
        className="video-directory-section"
        aria-labelledby="hidden-videos-title"
      >
        <h2 className="section-heading" id="hidden-videos-title">
          Hidden Videos
        </h2>
        {media?.modern && media.groups.length ? (
          <MediaGroupDirectory groups={media.groups} preview />
        ) : !media?.modern && videos.length ? (
          groupVideos(videos).map((group) => (
            <section key={group.key} className="preview-video-group">
              <h3>{group.name}</h3>
              <VideoGallery videos={group.videos} />
            </section>
          ))
        ) : (
          <p className="empty-state">
            No hidden videos are in the current snapshot.
          </p>
        )}
      </section>
    </main>
  );
}
