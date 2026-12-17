import { mediaLabels } from "@/lib/videos/media-labels";
import type { SheetVideo } from "@/lib/videos/sheet-videos";
import { MediaViewer } from "./media-viewer";
import { MediaRelatedLinks } from "./media-directory";

export function VideoCard({
  entry,
  heading: Heading = "h3",
  group = false,
}: {
  entry: SheetVideo;
  heading?: "h3" | "h4";
  group?: boolean;
}) {
  if (entry.hidden) return null;
  return (
    <article className="library-video-card">
      <MediaViewer
        asset={{
          ...entry.video,
          id: entry.id,
          title: entry.title,
          thumbnail: entry.thumbnail,
        }}
      />
      <div className="library-video-copy">
        <Heading>{entry.title}</Heading>
        {entry.subtitle && (
          <p className="collection-subtitle">{entry.subtitle}</p>
        )}
        {entry.description && (
          <p className="media-description">{entry.description}</p>
        )}
        {group && <p className="library-video-group">{entry.group}</p>}
        {!!entry.relatedTopics?.length && (
          <div>
            <p className="library-video-group">{mediaLabels.related}</p>
            <MediaRelatedLinks links={entry.relatedTopics} />
          </div>
        )}
      </div>
    </article>
  );
}
