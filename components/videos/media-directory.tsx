import Link from "next/link";
import type { Route } from "next";
import { JourneyStatusMarker } from "@/components/collections/journey-status-marker";
import {
  featuredMedia,
  featuredMediaAssets,
  groupIsNew,
  itemIsNew,
  uniqueMediaAssets,
  mediaHref,
  type MediaAsset,
  type MediaGroup,
  type MediaItem,
} from "@/lib/videos/sheet-media";
import { MediaThumbnail, MediaViewer } from "./media-viewer";
import { mediaLabels } from "@/lib/videos/media-labels";

export function MediaCard({
  group,
  item = group,
  compact = false,
  preview,
  useAssetCopy = false,
  textOnly = false,
}: {
  group: MediaGroup;
  item?: MediaItem;
  compact?: boolean;
  preview?: MediaAsset;
  useAssetCopy?: boolean;
  textOnly?: boolean;
}) {
  const isGroup = item === group;
  const small = compact || textOnly;
  const subtitle = useAssetCopy ? preview?.subtitle : item.subtitle;
  const description = useAssetCopy ? preview?.description : item.description;
  return (
    <Link
      className={
        small
          ? "library-video-card media-directory-card media-compact-card"
          : "library-video-card media-directory-card"
      }
      href={mediaHref(group, item)}
      prefetch={false}
    >
      {!small && (
        <div className="library-video-thumb media-static-thumb">
          <MediaThumbnail
            thumbnail={preview ? preview.thumbnail : item.thumbnail}
            assets={
              preview
                ? [preview]
                : isGroup
                  ? [
                      ...item.assets,
                      ...group.subgroups.flatMap(({ assets }) => assets),
                    ]
                  : item.assets
            }
          />
        </div>
      )}
      <div className="library-video-copy">
        {!isGroup && <p className="library-video-group">{group.name}</p>}
        <h3>
          {small
            ? item.name
            : ((useAssetCopy ? preview?.title : undefined) ?? item.title)}
        </h3>
        {subtitle && <p className="collection-subtitle">{subtitle}</p>}
        <JourneyStatusMarker
          label={
            (isGroup ? groupIsNew(group) : itemIsNew(item)) ? "NEW" : undefined
          }
        />
        {!small && description && (
          <p className="media-description">{description}</p>
        )}
        <span className="video-directory-link">
          {isGroup && group.subgroups.length
            ? "View Entire Series"
            : mediaLabels.topic}
        </span>
      </div>
    </Link>
  );
}

export function FeaturedMedia({
  groups,
  home = false,
}: {
  groups: MediaGroup[];
  home?: boolean;
}) {
  const entries = featuredMedia(groups);
  const assets = featuredMediaAssets(groups);
  if (!entries.length && !assets.length) return null;
  return (
    <section
      className={
        home
          ? "featured-section home-featured-videos"
          : "video-directory-section"
      }
      aria-labelledby="featured-media"
    >
      <div className="directory-heading-row">
        <h2 id="featured-media" className="section-heading">
          {mediaLabels.highlights}
        </h2>
        {home && (
          <Link href="/watch-discover" className="video-directory-link">
            {mediaLabels.exploreAll}
          </Link>
        )}
      </div>
      <div
        className={
          entries.length + assets.length === 1
            ? "library-video-grid single-media-grid"
            : "library-video-grid"
        }
      >
        {entries.map(({ group, item }) => (
          <MediaCard key={mediaHref(group, item)} group={group} item={item} />
        ))}
        {assets.map(({ group, item, asset }) => (
          <MediaAssetCard
            key={asset.id}
            asset={asset}
            destinations={[{ group, item }]}
          />
        ))}
      </div>
    </section>
  );
}

export function MediaGroupDirectory({ groups }: { groups: MediaGroup[] }) {
  if (!groups.length) return null;
  return (
    <div className="library-video-grid">
      {groups.map((group) => (
        <MediaCard key={group.slug} group={group} />
      ))}
    </div>
  );
}

function MediaAssetCard({
  asset,
  destinations = [],
}: {
  asset: MediaAsset;
  destinations?: { group: MediaGroup; item: MediaItem }[];
}) {
  return (
    <article className="library-video-card">
      <MediaViewer asset={asset} />
      <div className="library-video-copy">
        <h3>{asset.title}</h3>
        {asset.subtitle && (
          <p className="collection-subtitle">{asset.subtitle}</p>
        )}
        {asset.description && (
          <p className="media-description">{asset.description}</p>
        )}
        {destinations.map(({ group, item }) => (
          <div className="media-topic-link" key={item.slug}>
            <Link href={mediaHref(group, item)} prefetch={false}>
              {mediaLabels.topic}: {item.name}
            </Link>
            <JourneyStatusMarker
              label={item !== group && itemIsNew(item) ? "NEW" : undefined}
            />
          </div>
        ))}
      </div>
    </article>
  );
}

export function MediaAssets({
  item,
  assets = item?.assets ?? [],
  overview,
}: {
  item?: MediaItem;
  assets?: MediaAsset[];
  overview?: {
    group: MediaGroup;
    entries: { asset: MediaAsset; topics: MediaItem[] }[];
  };
}) {
  const cards = overview
    ? overview.entries.map(({ asset, topics }) => ({
        asset,
        destinations: topics.map((topic) => ({
          group: overview.group,
          item: topic,
        })),
      }))
    : uniqueMediaAssets(assets).map((asset) => ({ asset, destinations: [] }));
  return (
    <div
      className={
        cards.length === 1
          ? "library-video-grid single-media-grid"
          : "library-video-grid"
      }
    >
      {cards.map(({ asset, destinations }) => (
        <MediaAssetCard
          key={asset.id}
          asset={asset}
          destinations={destinations}
        />
      ))}
    </div>
  );
}

export function MediaRelatedLinks({
  links,
}: {
  links: { href: string; label: string }[];
}) {
  return (
    <ul className="media-related-links">
      {links.map(({ href: link, label }) => {
        const external = !link.startsWith("/");
        const content = (
          <>
            <span className="media-related-label">{label}</span>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path
                d={
                  external
                    ? "M13 5h6v6m0-6-8 8m6-1v7H5V7h7"
                    : "M4 12h15m-6-6 6 6-6 6"
                }
              />
            </svg>
          </>
        );
        return (
          <li key={link}>
            {!external ? (
              <Link href={link as Route} prefetch={false}>
                {content}
              </Link>
            ) : (
              <a href={link} target="_blank" rel="noopener noreferrer">
                {content}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}
