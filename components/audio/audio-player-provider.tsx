"use client";

import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { PublicAudio } from "@/lib/domain/audio";
import { formatDuration } from "@/lib/audio/source-utils";
import { PlaybackSession, type QueueEntry } from "@/lib/audio/playback-session";
import { audioTransport, youtubeTransport } from "@/lib/audio/media-transports";

type ContextValue = {
  currentAudio: PublicAudio | null;
  currentPartName?: string;
  status: string;
  playAudio: (
    audio: PublicAudio,
    queue?: readonly PublicAudio[],
    preferVideo?: boolean,
  ) => void;
  playJourney: (
    entries: readonly QueueEntry[],
    label: string,
    preview?: boolean,
  ) => void;
  clearPreviewPlayback: () => void;
  pauseAudio: () => void;
  suspendForExternalVideo: () => () => void;
  resumeAudio: () => void;
  togglePlayback: () => void;
  stopAudio: () => void;
  closeAudio: () => void;
  seek: (seconds: number) => void;
  setVolume: (value: number) => void;
  setPlaybackRate: (rate: number) => void;
  playNext: () => void;
  playPrevious: () => void;
};
const AudioPlayerContext = createContext<ContextValue | null>(null);
export function useAudioPlayer() {
  const value = useContext(AudioPlayerContext);
  if (!value)
    throw new Error("useAudioPlayer must be used inside AudioPlayerProvider.");
  return value;
}

export function AudioPlayerProvider({ children }: { children: ReactNode }) {
  const audio = useRef<HTMLAudioElement>(null);
  const videoHost = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  const privateQueue = useRef(false);
  const [session] = useState(
    () =>
      new PlaybackSession(() => {
        throw new Error("Player is not mounted");
      }),
  );
  useLayoutEffect(() => {
    session.setTransportFactory((source, events) =>
      source.kind === "direct-audio"
        ? audioTransport(audio.current!, source, events)
        : youtubeTransport(videoHost.current!, source, events),
    );
  }, [session]);
  const state = useSyncExternalStore(
    session.subscribe,
    session.getSnapshot,
    session.getSnapshot,
  );
  const current = state.queue[state.index];
  const [volume, setVolume] = useState(1);
  const [rate, setRate] = useState(1);
  const [expanded, setExpanded] = useState(false);
  const togglePlayback = () =>
    state.status === "playing" || state.status === "loading"
      ? session.pause()
      : session.resume();
  useEffect(() => () => session.dispose(), [session]);
  useLayoutEffect(() => {
    if (!bar.current) return;
    const update = () =>
      document.documentElement.style.setProperty(
        "--player-space",
        `${bar.current?.getBoundingClientRect().height ?? 0}px`,
      );
    update();
    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    observer?.observe(bar.current);
    return () => {
      observer?.disconnect();
      document.documentElement.style.removeProperty("--player-space");
    };
  }, [current?.audio.id, state.summary]);
  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    if (!current) {
      navigator.mediaSession.metadata = null;
      navigator.mediaSession.playbackState = "none";
      return;
    }
    if (typeof MediaMetadata !== "undefined")
      navigator.mediaSession.metadata = new MediaMetadata({
        title: `EnPani ${current.audio.audioNumber ?? ""} · ${current.audio.title}`,
        album: state.label,
      });
    navigator.mediaSession.playbackState =
      state.status === "playing" ? "playing" : "paused";
    const handlers: Partial<
      Record<MediaSessionAction, MediaSessionActionHandler>
    > = {
      play: session.resume,
      pause: session.pause,
      stop: session.stop,
      nexttrack: session.next,
      previoustrack: session.previous,
      seekto: (details) => session.seek(details.seekTime ?? 0),
    };
    Object.entries(handlers).forEach(([action, handler]) => {
      try {
        navigator.mediaSession.setActionHandler(
          action as MediaSessionAction,
          handler,
        );
      } catch {}
    });
    return () =>
      Object.keys(handlers).forEach((action) => {
        try {
          navigator.mediaSession.setActionHandler(
            action as MediaSessionAction,
            null,
          );
        } catch {}
      });
  }, [current, session, state.status, state.label]);
  return (
    <AudioPlayerContext.Provider
      value={{
        currentAudio: current?.audio ?? null,
        currentPartName: current?.partName,
        status: state.status,
        playAudio: (entry, queue = [entry], preferVideo = false) => {
          // A public action replaces any privately labelled queue.
          if (!session.externalVideoActive()) privateQueue.current = false;
          const index = queue.findIndex((a) => a.id === entry.id);
          session.start(
            (index >= 0 ? queue : [entry]).map((audio) => ({ audio })),
            "EnPani",
            preferVideo,
            Math.max(0, index),
          );
        },
        playJourney: (entries, label, preview = false) => {
          if (session.externalVideoActive()) return;
          privateQueue.current = preview;
          session.start(entries, label);
        },
        clearPreviewPlayback: () => {
          if (privateQueue.current) {
            privateQueue.current = false;
            session.close();
          }
        },
        pauseAudio: session.pause,
        suspendForExternalVideo: session.suspendForExternalVideo,
        resumeAudio: session.resume,
        togglePlayback,
        stopAudio: session.stop,
        closeAudio: session.close,
        seek: session.seek,
        setVolume: session.volume,
        setPlaybackRate: session.rate,
        playNext: session.next,
        playPrevious: session.previous,
      }}
    >
      {children}
      <audio ref={audio} aria-hidden="true" />
      <aside
        ref={bar}
        className={`global-player ${expanded ? "is-expanded" : ""} ${state.kind === "youtube" ? "has-video" : ""}`}
        aria-label="Audio player"
        hidden={!current && !state.summary}
      >
        <div
          ref={videoHost}
          className="journey-video-host"
          hidden={state.kind !== "youtube"}
        />
        {current ? (
          <>
            <button
              className="global-player-expand"
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
            >
              {expanded ? "Minimize player" : "Expand player"}
            </button>
            <div className="global-player-track">
              <p className="global-player-title">
                {current.audio.audioNumber
                  ? `Enpani #${current.audio.audioNumber} · `
                  : ""}
                {current.audio.title}
              </p>
              {current.partName ? <p>{current.partName}</p> : null}
              <p>
                {state.index + 1} of {state.queue.length} · {state.label}
              </p>
            </div>
            <div className="global-player-controls">
              <button
                type="button"
                onClick={session.previous}
                disabled={state.index === 0}
                aria-label="Previous audio"
              >
                ‹
              </button>
              <button
                type="button"
                className="global-player-main-control"
                onClick={togglePlayback}
                aria-label={
                  state.status === "playing" ? "Pause audio" : "Play audio"
                }
              >
                {state.status === "playing"
                  ? "Pause"
                  : state.status === "blocked"
                    ? "Resume"
                    : "Play"}
              </button>
              <button
                type="button"
                className="global-player-stop-control"
                onClick={session.stop}
                aria-label="Stop audio"
              >
                Stop
              </button>
              <button
                type="button"
                onClick={session.next}
                aria-label="Next audio"
              >
                ›
              </button>
              <button
                type="button"
                className="global-player-close-control"
                onClick={session.close}
                aria-label="Close audio player"
              >
                ×
              </button>
            </div>
            <div className="global-player-progress">
              <span>{formatDuration(state.time)}</span>
              <input
                aria-label="Audio progress"
                type="range"
                min="0"
                max={state.duration || 0}
                step="1"
                value={Math.min(state.time, state.duration || 0)}
                disabled={!state.duration}
                onChange={(e) => session.seek(Number(e.target.value))}
              />
              <span>{formatDuration(state.duration)}</span>
            </div>
            <div className="global-player-options">
              <label>
                Volume
                <input
                  aria-label="Volume"
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={volume}
                  onChange={(e) => {
                    setVolume(Number(e.target.value));
                    session.volume(Number(e.target.value));
                  }}
                />
              </label>
              <label>
                Speed
                <select
                  aria-label="Playback speed"
                  value={rate}
                  onChange={(e) => {
                    setRate(Number(e.target.value));
                    session.rate(Number(e.target.value));
                  }}
                >
                  {[0.75, 1, 1.25, 1.5, 2].map((value) => (
                    <option key={value} value={value}>
                      {value}×
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {state.status === "loading" ? (
              <p className="player-notice" role="status">
                Loading media…
              </p>
            ) : null}
            {state.status === "blocked" ? (
              <p className="player-notice" role="status">
                Your browser paused automatic playback. Select Resume to
                continue.
              </p>
            ) : null}
          </>
        ) : null}
        {state.summary ? (
          <div className="playback-summary" role="status">
            <p>
              {state.summary.label}:{" "}
              {state.summary.stopped ? "Stopped" : "Finished"}.{" "}
              {state.summary.completed} completed,{" "}
              {state.summary.skipped.length} skipped.
            </p>
            {state.summary.skipped.length ? (
              <details>
                <summary>Skipped EnPanis</summary>
                <ul>
                  {state.summary.skipped.map(({ audio, reason }, index) => (
                    <li key={`${audio.id}:${index}`}>
                      EnPani #{audio.audioNumber ?? "—"} · {audio.title} —{" "}
                      {reason}
                    </li>
                  ))}
                </ul>
              </details>
            ) : null}
            <button
              type="button"
              onClick={session.close}
              aria-label="Close audio player"
            >
              Close
            </button>
          </div>
        ) : null}
      </aside>
    </AudioPlayerContext.Provider>
  );
}
