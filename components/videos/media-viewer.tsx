"use client";

import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useAudioPlayer } from "@/components/audio/audio-player-provider";
import type { MediaAsset } from "@/lib/videos/sheet-media";

function derivedThumbnail(asset: MediaAsset) {
  if (asset.kind === "image") return asset.url;
  if (asset.kind === "youtube") {
    const id = asset.embed?.split("/").at(-1)?.split("?")[0];
    if (id) return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  }
}

export function MediaThumbnail({
  thumbnail,
  assets,
}: {
  thumbnail?: string;
  assets: readonly MediaAsset[];
}) {
  const [failed, setFailed] = useState<string[]>([]);
  const url = [
    thumbnail,
    ...assets.flatMap((asset) => [asset.thumbnail, derivedThumbnail(asset)]),
  ].find((candidate) => candidate && !failed.includes(candidate));
  return url ? (
    // Public remote media stays in the browser; no server image proxy.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      loading="lazy"
      referrerPolicy="no-referrer"
      alt=""
      onError={() => setFailed((old) => [...old, url])}
    />
  ) : (
    <span className="media-artwork-fallback" aria-hidden="true">
      ✦
    </span>
  );
}

function originalLabel(kind: MediaAsset["kind"]) {
  if (kind === "instagram") return "Watch on Instagram";
  if (kind === "image") return "Open original image";
  if (kind === "external") return "Open original media";
  return "Watch on the original platform";
}

function Original({ asset }: { asset: MediaAsset }) {
  if (!asset.url) return null;
  return (
    <a href={asset.url} target="_blank" rel="noopener noreferrer">
      {originalLabel(asset.kind)}{" "}
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

export function MediaViewer({ asset }: { asset: MediaAsset }) {
  const id = useId();
  const pathname = usePathname();
  const { suspendForExternalVideo } = useAudioPlayer();
  const modal = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const release = useRef<(() => void) | null>(null);
  const [open, setOpen] = useState(false);
  const [max, setMax] = useState(false);
  const [error, setError] = useState("");
  const image = asset.kind === "image";
  const playable = asset.kind === "mp4" || !!asset.embed;

  useEffect(() => {
    const current = modal.current;
    return () => {
      current?.close();
      release.current?.();
      release.current = null;
    };
  }, [pathname]);

  function show() {
    if (!modal.current || modal.current.open) return;
    modal.current.showModal();
    if (playable) release.current = suspendForExternalVideo();
    setError("");
    setMax(false);
    setOpen(true);
  }

  function close() {
    // Remove the iframe/video before releasing the shared playback lock.
    stage.current?.querySelector("video")?.pause();
    setOpen(false);
    release.current?.();
    release.current = null;
    trigger.current?.focus();
  }

  async function fullScreen() {
    try {
      const video = stage.current?.querySelector("video") as
        (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
      if (stage.current?.requestFullscreen && document.fullscreenEnabled)
        await stage.current.requestFullscreen();
      else if (video?.webkitEnterFullscreen) video.webkitEnterFullscreen();
      else setMax(true);
    } catch {
      setMax(true);
    }
  }

  return (
    <>
      {image || playable ? (
        <button
          ref={trigger}
          type="button"
          className="library-video-thumb"
          onClick={show}
          aria-label={`${image ? "Enlarge" : "Play"} ${asset.title}`}
        >
          <MediaThumbnail assets={[asset]} />
          <span className="library-video-play" aria-hidden="true">
            {image ? "⤢" : "▶"}
          </span>
        </button>
      ) : (
        <div className="library-video-thumb media-static-thumb">
          <MediaThumbnail assets={[asset]} />
        </div>
      )}
      {!image && !playable && (
        <div className="library-video-copy">
          {asset.url ? (
            <Original asset={asset} />
          ) : (
            <p>This media link is unavailable.</p>
          )}
        </div>
      )}
      {(image || playable) && (
        <dialog
          ref={modal}
          className="enpani-dialog video-dialog media-dialog"
          data-maximized={max || undefined}
          aria-labelledby={id}
          onClose={close}
        >
          <div className="video-dialog-heading">
            <h2 id={id}>{asset.title}</h2>
            <div className="media-dialog-actions">
              <button
                type="button"
                aria-pressed={max}
                onClick={() => setMax(!max)}
              >
                {max ? "Restore" : "Maximise"}
              </button>
              <button type="button" onClick={fullScreen}>
                Fullscreen
              </button>
              <button
                autoFocus
                type="button"
                onClick={() => modal.current?.close()}
              >
                {image ? "Close image" : "Close video"}
              </button>
            </div>
          </div>
          {open && (
            <div ref={stage} className="media-stage">
              {image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={asset.url}
                  alt={asset.title}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setError("This image could not be loaded here.")
                  }
                />
              ) : asset.kind === "mp4" ? (
                <video
                  src={asset.url}
                  controls
                  playsInline
                  preload="metadata"
                  onError={() =>
                    setError("This video could not be played here.")
                  }
                />
              ) : (
                <iframe
                  src={asset.embed}
                  title={asset.title}
                  className={asset.portrait ? "portrait-player" : undefined}
                  allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              )}
            </div>
          )}
          {error && <p role="alert">{error}</p>}
          <p className="video-dialog-source">
            <Original asset={asset} />
          </p>
        </dialog>
      )}
      {asset.kind === "instagram" && (
        <div className="library-video-copy">
          <Original asset={asset} />
        </div>
      )}
    </>
  );
}
