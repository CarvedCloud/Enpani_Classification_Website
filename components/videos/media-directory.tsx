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

export function MediaCard({
  group,
  item = group,
  compact = false,
}: {
  group: MediaGroup;
  item?: MediaItem;
  compact?: boolean;
}) {
  const isGroup = item === group;
  return (
    <Link
      className={
        compact
          ? "library-video-card media-directory-card media-compact-card"
          : "library-video-card media-directory-card"
      }
      href={mediaHref(group, item)}
      prefetch={false}
    >
      {!compact && (
        <div className="library-video-thumb media-static-thumb">
          <MediaThumbnail
            thumbnail={item.thumbnail}
            assets={
              isGroup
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
        <h3>{compact ? item.name : item.title}</h3>
        {item.subtitle && (
          <p className="collection-subtitle">{item.subtitle}</p>
        )}
        <JourneyStatusMarker
          label={
            (isGroup ? groupIsNew(group) : itemIsNew(item)) ? "NEW" : undefined
          }
        />
        {!compact && item.description && (
          <p className="media-description">{item.description}</p>
        )}
        <span className="video-directory-link">
          {isGroup && group.subgroups.length
            ? "View Entire Series"
            : "Explore media"}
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
          Featured in Watch &amp; Discover
        </h2>
        {home && (
          <Link href="/watch-discover" className="video-directory-link">
            View All Media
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
            destination={{ group, item }}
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
  destination,
}: {
  asset: MediaAsset;
  destination?: { group: MediaGroup; item: MediaItem };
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
        {destination && (
          <Link
            href={mediaHref(destination.group, destination.item)}
            prefetch={false}
          >
            Explore {destination.item.name}
          </Link>
        )}
      </div>
    </article>
  );
}

export function MediaAssets({
  item,
  assets = item?.assets ?? [],
}: {
  item?: MediaItem;
  assets?: MediaAsset[];
}) {
  const unique = uniqueMediaAssets(assets);
  return (
    <div
      className={
        unique.length === 1
          ? "library-video-grid single-media-grid"
          : "library-video-grid"
      }
    >
      {unique.map((asset) => (
        <MediaAssetCard key={asset.id} asset={asset} />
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
        return (
          <li key={link}>
            {link.startsWith("/") ? (
              <Link href={link as Route} prefetch={false}>
                {label}
              </Link>
            ) : (
              <a href={link} target="_blank" rel="noopener noreferrer">
                {label} <span className="sr-only">(opens in a new tab)</span>
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}
