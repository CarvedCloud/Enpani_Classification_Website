import Link from "next/link";
import type { Route } from "next";
import { JourneyStatusMarker } from "@/components/collections/journey-status-marker";
import {
  featuredMedia,
  mediaHref,
  type MediaGroup,
  type MediaItem,
} from "@/lib/videos/sheet-media";
import { MediaThumbnail, MediaViewer } from "./media-viewer";

export function MediaCard({
  group,
  item = group,
  preview = false,
}: {
  group: MediaGroup;
  item?: MediaItem;
  preview?: boolean;
}) {
  const isGroup = item === group;
  return (
    <Link
      className="library-video-card media-directory-card"
      href={mediaHref(group, item, preview)}
      prefetch={false}
    >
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
      <div className="library-video-copy">
        {!isGroup && <p className="library-video-group">{group.name}</p>}
        <h3>{item.title}</h3>
        {item.subtitle && (
          <p className="collection-subtitle">{item.subtitle}</p>
        )}
        <JourneyStatusMarker
          label={
            preview
              ? "UNPUBLISHED"
              : item.featured ||
                  (isGroup && group.subgroups.some((child) => child.featured))
                ? "NEW"
                : undefined
          }
        />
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
  if (!entries.length) return null;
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
          entries.length === 1
            ? "library-video-grid single-media-grid"
            : "library-video-grid"
        }
      >
        {entries.map(({ group, item }) => (
          <MediaCard key={mediaHref(group, item)} group={group} item={item} />
        ))}
      </div>
    </section>
  );
}

export function MediaGroupDirectory({
  groups,
  preview = false,
}: {
  groups: MediaGroup[];
  preview?: boolean;
}) {
  if (!groups.length) return null;
  return (
    <div className="library-video-grid">
      {groups.map((group) => (
        <MediaCard key={group.slug} group={group} preview={preview} />
      ))}
    </div>
  );
}

export function MediaAssets({ item }: { item: MediaItem }) {
  return (
    <div
      className={
        item.assets.length === 1
          ? "library-video-grid single-media-grid"
          : "library-video-grid"
      }
    >
      {item.assets.map((asset) => (
        <article key={asset.id} className="library-video-card">
          <MediaViewer asset={asset} />
          <div className="library-video-copy">
            <h3>{asset.title}</h3>
          </div>
        </article>
      ))}
    </div>
  );
}

export function MediaRelatedLinks({ links }: { links: string[] }) {
  return (
    <ul className="media-related-links">
      {links.map((link, index) => {
        const label =
          links.length === 1
            ? "Explore related content"
            : `Explore related content ${index + 1}`;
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
