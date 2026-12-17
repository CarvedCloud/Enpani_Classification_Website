import Link from "next/link";
import { JourneyStatusMarker } from "@/components/collections/journey-status-marker";
import { JourneyPlayback } from "@/components/collections/journey-playback";
import { AudioList } from "@/components/taxonomy/audio-list";
import { toPlaybackAudio } from "@/lib/audio/source-utils";
import type { PublicAudio } from "@/lib/domain/audio";
import {
  groupIsNew,
  itemIsNew,
  mediaHref,
  seriesOverview,
  type MediaGroup,
  type MediaItem,
} from "@/lib/videos/sheet-media";
import { seriesPresentation } from "@/lib/videos/series-presentation";
import { mediaLabels } from "@/lib/videos/media-labels";
import { MediaAssets, MediaCard, MediaRelatedLinks } from "./media-directory";

export function MediaDetail({
  group,
  item,
  catalogue,
}: {
  group: MediaGroup;
  item: MediaItem;
  catalogue: readonly PublicAudio[];
}) {
  const isGroup = item === group;
  const groupPath = mediaHref(group);
  const index = group.subgroups.indexOf(item);
  const previous = index > 0 ? group.subgroups[index - 1] : undefined;
  const next = index >= 0 ? group.subgroups[index + 1] : undefined;
  const presentation = seriesPresentation(group.name);
  const overview = isGroup ? seriesOverview(group) : undefined;
  const ordinaryAssets = overview?.ordinary ?? item.assets;
  const thematic =
    overview?.topics.filter(({ item }) => !item.sequential) ?? [];
  const sequential =
    overview?.topics.filter(({ item }) => item.sequential) ?? [];
  const hasImages = ordinaryAssets.some((asset) => asset.kind === "image");
  const hasVideos = ordinaryAssets.some(
    (asset) => asset.kind === "mp4" || !!asset.embed,
  );
  const subtitle =
    (isGroup ? presentation.subtitle : undefined) ??
    (isGroup || !item.assets.length ? item.subtitle : undefined);
  const description =
    isGroup || !item.assets.length ? item.description : undefined;
  const primaryIds = new Set(item.primaryAudioIds);
  const compareNumbers = (a: PublicAudio, b: PublicAudio) => {
    const number = (audio: PublicAudio) =>
      /^\d+$/.test(audio.audioNumber ?? "")
        ? Number(audio.audioNumber)
        : Number.MAX_SAFE_INTEGER;
    return number(a) - number(b) || a.id.localeCompare(b.id);
  };
  const audioById = new Map(catalogue.map((audio) => [audio.id, audio]));
  const ordered = item.audioIds
    .flatMap((id) => audioById.get(id) ?? [])
    .sort(compareNumbers);
  const primary = ordered.filter((audio) => primaryIds.has(audio.id));
  const related = ordered.filter((audio) => !primaryIds.has(audio.id));
  const mapped = [...primary, ...related];
  const primaryLabel =
    (item.sequential ? presentation.sequentialPrimary : undefined) ??
    presentation.primary ??
    "Primary Discourses";
  const topics = item.relatedTopics ?? [];
  return (
    <main id="main-content" className="catalogue-page media-detail-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/watch-discover" prefetch={false}>
          {mediaLabels.directory}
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
        <p className="eyebrow">{isGroup ? mediaLabels.series : group.name}</p>
        <h1 className="catalogue-title">{item.name}</h1>
        {subtitle && <p className="collection-subtitle">{subtitle}</p>}
        {isGroup && presentation.signature && (
          <p className="series-signature">
            {presentation.signature.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </p>
        )}
        {description && (
          <p className="catalogue-intro media-description">{description}</p>
        )}
        <JourneyStatusMarker
          label={
            (isGroup ? groupIsNew(group) : itemIsNew(item)) ? "NEW" : undefined
          }
        />
      </header>
      {!!overview?.prominent.length && (
        <section
          className="video-directory-section"
          aria-labelledby="media-series-intro"
        >
          <h2 className="section-heading" id="media-series-intro">
            {mediaLabels.beginning}
          </h2>
          <MediaAssets overview={{ group, entries: overview.prominent }} />
        </section>
      )}
      {isGroup &&
        [
          {
            heading: presentation.thematic ?? "Explore the series",
            entries: thematic,
            compact: false,
          },
          {
            heading: presentation.sequential ?? "In sequence",
            entries: sequential,
            compact: true,
          },
        ].map(({ heading, entries, compact }) =>
          entries.length ? (
            <nav
              key={heading}
              className="video-directory-section"
              aria-label={heading}
            >
              <h2 className="section-heading">{heading}</h2>
              <ol
                className={
                  compact
                    ? "library-video-grid series-subgroup-grid series-sequential-grid"
                    : "library-video-grid series-subgroup-grid"
                }
              >
                {entries.map(({ item: child, ...preview }) => (
                  <li key={child.slug}>
                    <MediaCard
                      group={group}
                      item={child}
                      compact={compact}
                      {...preview}
                    />
                  </li>
                ))}
              </ol>
            </nav>
          ) : null,
        )}
      {ordinaryAssets.length > 0 && (
        <section
          className="video-directory-section"
          aria-labelledby="media-assets"
        >
          <h2 className="section-heading" id="media-assets">
            {hasVideos
              ? hasImages
                ? "Videos & Images"
                : "Watch Video"
              : hasImages
                ? ordinaryAssets.length === 1
                  ? "View Image"
                  : "View Images"
                : "Multimedia"}
          </h2>
          <MediaAssets assets={ordinaryAssets} />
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
            buttonLabel="Play All EnPanis"
          />
          {[
            { title: primaryLabel, audios: primary, start: 1 },
            {
              title: "Related EnPani Discourses",
              audios: related,
              start: primary.length + 1,
            },
          ].map(({ title, audios, start }) =>
            audios.length ? (
              <section
                key={title}
                className="media-discourse-section"
                aria-label={title}
              >
                <h3 className="section-heading">{title}</h3>
                <AudioList
                  audios={audios}
                  firstItemNumber={start}
                  showTaxonomy
                  showReadingLinks
                  journeyPartName={item.name}
                />
              </section>
            ) : null,
          )}
        </section>
      )}
      {topics.length > 0 && (
        <section
          className="video-directory-section"
          aria-labelledby="media-related"
        >
          <h2 className="section-heading" id="media-related">
            {mediaLabels.related}
          </h2>
          <MediaRelatedLinks links={topics} />
        </section>
      )}
      {!isGroup && (
        <nav className="media-pagination" aria-label="More from this series">
          {previous && (
            <Link href={mediaHref(group, previous)} prefetch={false}>
              ‹ Previous: {previous.name}
            </Link>
          )}
          <Link href={groupPath} prefetch={false}>
            View Entire Series
          </Link>
          {next && (
            <Link href={mediaHref(group, next)} prefetch={false}>
              Next: {next.name} ›
            </Link>
          )}
        </nav>
      )}
    </main>
  );
}
