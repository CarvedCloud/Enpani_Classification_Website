import Link from "next/link";
import { JourneyStatusMarker } from "@/components/collections/journey-status-marker";
import { JourneyPlayback } from "@/components/collections/journey-playback";
import { AudioList } from "@/components/taxonomy/audio-list";
import { toPlaybackAudio } from "@/lib/audio/source-utils";
import type { PublicAudio } from "@/lib/domain/audio";
import {
  mediaHref,
  type MediaGroup,
  type MediaItem,
} from "@/lib/videos/sheet-media";
import { MediaAssets, MediaRelatedLinks } from "./media-directory";

export function MediaDetail({
  group,
  item,
  catalogue,
  preview = false,
}: {
  group: MediaGroup;
  item: MediaItem;
  catalogue: readonly PublicAudio[];
  preview?: boolean;
}) {
  const isGroup = item === group;
  const directory = preview
    ? "/private-preview#hidden-videos"
    : "/watch-discover";
  const groupPath = mediaHref(group, group, preview);
  const index = group.subgroups.indexOf(item);
  const previous = index > 0 ? group.subgroups[index - 1] : undefined;
  const next = index >= 0 ? group.subgroups[index + 1] : undefined;
  const audioById = new Map(catalogue.map((audio) => [audio.id, audio]));
  const mapped = item.audioIds.flatMap((id) => audioById.get(id) ?? []);
  return (
    <main id="main-content" className="catalogue-page media-detail-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href={directory} prefetch={false}>
          {preview ? "Hidden Videos" : "Watch & Discover"}
        </Link>
        <span aria-hidden="true">/</span>
        {!isGroup && (
          <>
            <Link href={groupPath} prefetch={false}>
              {group.name}
            </Link>
            <span aria-hidden="true">/</span>
          </>
        )}
        <span aria-current="page">{item.name}</span>
      </nav>
      <header className="collection-header">
        <p className="eyebrow">
          {preview
            ? "Unpublished media · read-only preview"
            : isGroup
              ? "Media series"
              : group.name}
        </p>
        <h1 className="catalogue-title">{item.title}</h1>
        {item.subtitle && (
          <p className="collection-subtitle">{item.subtitle}</p>
        )}
        {item.description && (
          <p className="catalogue-intro media-description">
            {item.description}
          </p>
        )}
        <JourneyStatusMarker
          label={preview ? "UNPUBLISHED" : item.featured ? "NEW" : undefined}
        />
      </header>
      {isGroup && group.subgroups.length > 0 && (
        <nav
          className="journey-overview"
          aria-labelledby="media-series-heading"
        >
          <h2 id="media-series-heading" className="section-heading">
            Explore the series
          </h2>
          <ol className="media-series-list">
            {group.subgroups.map((child) => (
              <li key={child.slug}>
                <Link href={mediaHref(group, child, preview)} prefetch={false}>
                  {child.name}{" "}
                  <JourneyStatusMarker
                    label={!preview && child.featured ? "NEW" : undefined}
                  />
                </Link>
                {child.subtitle && (
                  <p className="nav-journey-subtitle">{child.subtitle}</p>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}
      {item.assets.length > 0 && (
        <section
          className="video-directory-section"
          aria-labelledby="media-assets"
        >
          <h2 className="section-heading" id="media-assets">
            Watch &amp; view
          </h2>
          <MediaAssets item={item} />
        </section>
      )}
      {mapped.length > 0 && (
        <section
          className="video-directory-section"
          aria-labelledby="media-listening"
        >
          <h2 className="section-heading" id="media-listening">
            Listen &amp; Explore
          </h2>
          <JourneyPlayback
            entries={mapped.map((audio) => ({
              audio: toPlaybackAudio(audio),
              partName: item.name,
            }))}
            label={item.title}
            buttonLabel="Play All Enpanis"
            preview={preview}
          />
          <AudioList
            audios={mapped}
            firstItemNumber={1}
            showTaxonomy
            showReadingLinks
            journeyPartName={item.name}
            previewJourney={preview}
          />
        </section>
      )}
      {item.related.length > 0 && (
        <section
          className="video-directory-section"
          aria-labelledby="media-related"
        >
          <h2 className="section-heading" id="media-related">
            Related content
          </h2>
          <MediaRelatedLinks links={item.related} />
        </section>
      )}
      {!isGroup && (
        <nav className="media-pagination" aria-label="More from this series">
          {previous && (
            <Link href={mediaHref(group, previous, preview)} prefetch={false}>
              ‹ Previous: {previous.name}
            </Link>
          )}
          <Link href={groupPath} prefetch={false}>
            View Entire Series
          </Link>
          {next && (
            <Link href={mediaHref(group, next, preview)} prefetch={false}>
              Next: {next.name} ›
            </Link>
          )}
        </nav>
      )}
    </main>
  );
}
