"use client";

import Link from "next/link";
import type { Route } from "next";
import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { SheetVideo } from "@/lib/videos/sheet-videos";
import { useAudioPlayer } from "@/components/audio/audio-player-provider";

function PlayIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 5l12 7-12 7z" fill="currentColor" />
    </svg>
  );
}

export function VideoCard({
  entry,
  heading = "h3",
  group = false,
}: {
  entry: SheetVideo;
  heading?: "h3" | "h4";
  group?: boolean;
}) {
  const { suspendForExternalVideo } = useAudioPlayer();
  const dialog = useRef<HTMLDialogElement>(null);
  const release = useRef<(() => void) | null>(null);
  const [open, setOpen] = useState(false);
  const [failedThumbnail, setFailedThumbnail] = useState<string[]>([]);
  const [videoError, setVideoError] = useState(false);
  const id = useId();
  const pathname = usePathname();
  const Heading = heading;
  const { video } = entry;
  const youtubeId =
    video.kind === "youtube" ? video.embed?.split("/").at(-1) : undefined;
  const thumbnail = [
    entry.thumbnail,
    youtubeId
      ? "https://i.ytimg.com/vi/" + youtubeId + "/hqdefault.jpg"
      : undefined,
  ].find((url) => url && !failedThumbnail.includes(url));
  useEffect(() => () => release.current?.(), []);
  useEffect(() => {
    const modal = dialog.current;
    return () => {
      if (modal?.open) modal.close();
    };
  }, [pathname]);

  function show() {
    if (dialog.current?.open) return;
    dialog.current?.showModal();
    release.current = suspendForExternalVideo();
    setVideoError(false);
    setOpen(true);
  }
  function close() {
    setOpen(false);
    release.current?.();
    release.current = null;
  }
  return (
    <article className="library-video-card">
      <button
        className="library-video-thumb"
        type="button"
        aria-label={`Play ${entry.title}`}
        onClick={show}
      >
        {thumbnail && (
          // Arbitrary worksheet-controlled image hosts are loaded by the browser,
          // not fetched/proxied by the server image optimizer.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumbnail}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() =>
              setFailedThumbnail((values) => [...values, thumbnail])
            }
          />
        )}
        <span className="library-video-play">
          <PlayIcon />
        </span>
      </button>
      <div className="library-video-copy">
        <Heading>{entry.title}</Heading>
        {entry.subtitle && (
          <p className="collection-subtitle">{entry.subtitle}</p>
        )}
        {entry.description && <p>{entry.description}</p>}
        {group && <p className="library-video-group">{entry.group}</p>}
        {entry.hidden && <span className="journey-new-badge">UNPUBLISHED</span>}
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
      <dialog
        ref={dialog}
        className="enpani-dialog video-dialog"
        aria-labelledby={id}
        onClose={close}
      >
        <div className="video-dialog-heading">
          <h2 id={id}>{entry.title}</h2>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            autoFocus
          >
            Close video
          </button>
        </div>
        {open &&
          (video.kind === "mp4" ? (
            <video
              src={video.url}
              controls
              playsInline
              autoPlay
              preload="metadata"
              onError={() => setVideoError(true)}
            />
          ) : (
            <iframe
              className={video.portrait ? "portrait-player" : undefined}
              src={video.embed}
              title={entry.title}
              allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ))}
        {videoError && <p role="alert">This video could not be played here.</p>}
        <p className="video-dialog-source">
          <a href={video.url} target="_blank" rel="noopener noreferrer">
            Watch on the original platform{" "}
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </p>
      </dialog>
    </article>
  );
}
