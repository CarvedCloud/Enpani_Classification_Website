import Link from "next/link";
import type { Route } from "next";
import type { SheetVideo } from "@/lib/videos/sheet-videos";
import { MediaViewer } from "./media-viewer";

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
        {entry.related &&
          (entry.related.startsWith("/") ? (
            <Link href={entry.related as Route} prefetch={false}>
              Explore Related Enpani Discourses
            </Link>
          ) : (
            <a href={entry.related} target="_blank" rel="noopener noreferrer">
              Explore Related Enpani Discourses{" "}
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          ))}
      </div>
    </article>
  );
}
