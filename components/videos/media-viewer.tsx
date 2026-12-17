"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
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

function ViewerIcon({
  kind,
}: {
  kind: "expand" | "restore" | "fullscreen" | "close" | "play";
}) {
  const paths = {
    expand: "M6 10V6h4m4 0h4v4m0 4v4h-4m-4 0H6v-4",
    restore: "M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4",
    fullscreen: "M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5",
    close: "m6 6 12 12M18 6 6 18",
    play: "M9 5v14l11-7z",
  };
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill={kind === "play" ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[kind]} />
    </svg>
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
  const [nativeRatio, setNativeRatio] = useState<number>();
  const [fullscreenAvailable, setFullscreenAvailable] = useState(false);
  const [error, setError] = useState("");
  const image = asset.kind === "image";
  const playable = asset.kind === "mp4" || !!asset.embed;
  const ratio =
    nativeRatio ?? (asset.kind === "youtube" ? asset.aspectRatio : undefined);
  const portrait = ratio ? ratio < 1 : asset.portrait;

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
    setNativeRatio(undefined);
    setFullscreenAvailable(
      document.fullscreenEnabled &&
        typeof Element.prototype.requestFullscreen === "function",
    );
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
          aria-label={`${image ? "View Image" : "Watch Video"}: ${asset.title}`}
        >
          <MediaThumbnail assets={[asset]} />
          <span className="library-video-play" aria-hidden="true">
            <ViewerIcon kind={image ? "expand" : "play"} />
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
            <p>Media yet to be added</p>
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
                aria-label={max ? "Restore" : "Maximise"}
                title={max ? "Restore" : "Maximise"}
                onClick={() => setMax(!max)}
              >
                <ViewerIcon kind={max ? "restore" : "expand"} />
              </button>
              {fullscreenAvailable && (
                <button
                  type="button"
                  aria-label="Fullscreen"
                  title="Fullscreen"
                  onClick={fullScreen}
                >
                  <ViewerIcon kind="fullscreen" />
                </button>
              )}
              <button
                autoFocus
                type="button"
                aria-label={image ? "Close image" : "Close video"}
                title={image ? "Close image" : "Close video"}
                onClick={() => modal.current?.close()}
              >
                <ViewerIcon kind="close" />
              </button>
            </div>
          </div>
          {open && (
            <div
              ref={stage}
              className="media-stage"
              data-portrait={portrait || undefined}
              style={
                ratio
                  ? ({ "--media-ratio": ratio } as CSSProperties)
                  : undefined
              }
            >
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
                  onLoadedMetadata={({ currentTarget: video }) => {
                    if (video.videoWidth && video.videoHeight)
                      setNativeRatio(video.videoWidth / video.videoHeight);
                  }}
                  onError={() =>
                    setError("This video could not be played here.")
                  }
                />
              ) : (
                <iframe
                  src={asset.embed}
                  title={asset.title}
                  className={portrait ? "portrait-player" : undefined}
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
