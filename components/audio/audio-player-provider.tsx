"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { formatDuration, getDirectAudioSource } from "@/lib/audio/source-utils";
import type { PublicAudio } from "@/lib/domain/audio";

type PlayerStatus = "idle" | "loading" | "playing" | "paused" | "error";

type AudioPlayerContextValue = {
  currentAudio: PublicAudio | null;
  status: PlayerStatus;
  playAudio: (audio: PublicAudio, queue?: readonly PublicAudio[]) => void;
  pauseAudio: () => void;
  resumeAudio: () => void;
  togglePlayback: () => void;
  stopAudio: () => void;
  closeAudio: () => void;
  seek: (seconds: number) => void;
  setVolume: (volume: number) => void;
  setPlaybackRate: (playbackRate: number) => void;
  playNext: () => void;
  playPrevious: () => void;
};

const AudioPlayerContext = createContext<AudioPlayerContextValue | null>(null);

export function useAudioPlayer(): AudioPlayerContextValue {
  const context = useContext(AudioPlayerContext);
  if (!context)
    throw new Error("useAudioPlayer must be used inside AudioPlayerProvider.");
  return context;
}

function skipToPlayableAudio(
  queue: readonly PublicAudio[],
  startIndex: number,
  direction: 1 | -1,
): PublicAudio | undefined {
  for (
    let index = startIndex + direction;
    index >= 0 && index < queue.length;
    index += direction
  ) {
    if (getDirectAudioSource(queue[index]!)) return queue[index];
  }
  return undefined;
}

export function AudioPlayerProvider({ children }: { children: ReactNode }) {
  const audioElement = useRef<HTMLAudioElement>(null);
  const [currentAudio, setCurrentAudio] = useState<PublicAudio | null>(null);
  const [queue, setQueue] = useState<readonly PublicAudio[]>([]);
  const [status, setStatus] = useState<PlayerStatus>("idle");
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolumeState] = useState(1);
  const [playbackRate, setPlaybackRateState] = useState(1);
  const [isExpanded, setIsExpanded] = useState(false);

  const playAudio = useCallback(
    (audio: PublicAudio, contextQueue: readonly PublicAudio[] = [audio]) => {
      const source = getDirectAudioSource(audio);
      const element = audioElement.current;

      if (!source || !element) return;

      setCurrentAudio(audio);
      setQueue(contextQueue.length ? contextQueue : [audio]);
      setCurrentTime(0);
      setDuration(0);
      setStatus("loading");
      element.src = source.url;
      element.load();
      void element.play().catch(() => setStatus("error"));
    },
    [],
  );

  const pauseAudio = useCallback(() => {
    audioElement.current?.pause();
  }, []);

  const resumeAudio = useCallback(() => {
    if (!audioElement.current) return;
    setStatus("loading");
    void audioElement.current.play().catch(() => setStatus("error"));
  }, []);

  const togglePlayback = useCallback(() => {
    if (status === "playing") pauseAudio();
    else resumeAudio();
  }, [pauseAudio, resumeAudio, status]);

  const stopAudio = useCallback(() => {
    const element = audioElement.current;
    if (!element) return;

    element.pause();
    element.currentTime = 0;
    setCurrentTime(0);
    setStatus("idle");
  }, []);

  const closeAudio = useCallback(() => {
    const element = audioElement.current;

    if (element) {
      element.pause();
      element.removeAttribute("src");
      element.load();
    }

    setCurrentAudio(null);
    setQueue([]);
    setStatus("idle");
    setCurrentTime(0);
    setDuration(0);
    setIsExpanded(false);
  }, []);

  const seek = useCallback((seconds: number) => {
    if (!audioElement.current || !Number.isFinite(seconds)) return;
    audioElement.current.currentTime = seconds;
    setCurrentTime(seconds);
  }, []);

  const setVolume = useCallback((nextVolume: number) => {
    const safeVolume = Math.min(1, Math.max(0, nextVolume));
    if (audioElement.current) audioElement.current.volume = safeVolume;
    setVolumeState(safeVolume);
  }, []);

  const setPlaybackRate = useCallback((nextRate: number) => {
    if (audioElement.current) audioElement.current.playbackRate = nextRate;
    setPlaybackRateState(nextRate);
  }, []);

  const moveQueue = useCallback(
    (direction: 1 | -1) => {
      if (!currentAudio) return;
      const currentIndex = queue.findIndex(
        (audio) => audio.id === currentAudio.id,
      );
      const nextAudio = skipToPlayableAudio(queue, currentIndex, direction);
      if (nextAudio) playAudio(nextAudio, queue);
    },
    [currentAudio, playAudio, queue],
  );

  const playNext = useCallback(() => moveQueue(1), [moveQueue]);
  const playPrevious = useCallback(() => moveQueue(-1), [moveQueue]);

  const contextValue = useMemo<AudioPlayerContextValue>(
    () => ({
      currentAudio,
      status,
      playAudio,
      pauseAudio,
      resumeAudio,
      togglePlayback,
      stopAudio,
      closeAudio,
      seek,
      setVolume,
      setPlaybackRate,
      playNext,
      playPrevious,
    }),
    [
      currentAudio,
      pauseAudio,
      playAudio,
      playNext,
      playPrevious,
      resumeAudio,
      seek,
      setPlaybackRate,
      setVolume,
      status,
      stopAudio,
      togglePlayback,
      closeAudio,
    ],
  );

  return (
    <AudioPlayerContext.Provider value={contextValue}>
      {children}
      <audio
        ref={audioElement}
        aria-hidden="true"
        onCanPlay={() =>
          setStatus((previousStatus) =>
            previousStatus === "loading" ? "paused" : previousStatus,
          )
        }
        onDurationChange={(event) =>
          setDuration(
            Number.isFinite(event.currentTarget.duration)
              ? event.currentTarget.duration
              : 0,
          )
        }
        onEnded={playNext}
        onError={() => setStatus("error")}
        onPause={() => setStatus("paused")}
        onPlay={() => setStatus("playing")}
        onTimeUpdate={(event) =>
          setCurrentTime(event.currentTarget.currentTime)
        }
        onWaiting={() => setStatus("loading")}
      />
      {currentAudio ? (
        <aside
          className={`global-player ${isExpanded ? "is-expanded" : ""}`}
          aria-label="Audio player"
        >
          <button
            className="global-player-expand"
            type="button"
            onClick={() => setIsExpanded((expanded) => !expanded)}
            aria-expanded={isExpanded}
          >
            {isExpanded ? "Minimize player" : "Expand player"}
          </button>
          <div className="global-player-track">
            <p className="global-player-title">
              {currentAudio.audioNumber
                ? `Enpani #${currentAudio.audioNumber} · `
                : ""}
              {currentAudio.title}
            </p>
            {currentAudio.translatedTitle &&
            currentAudio.translatedTitle !== currentAudio.title ? (
              <p>{currentAudio.translatedTitle}</p>
            ) : null}
          </div>
          <div className="global-player-controls">
            <button
              type="button"
              onClick={playPrevious}
              aria-label="Previous audio"
            >
              ‹
            </button>
            <button
              type="button"
              className="global-player-main-control"
              onClick={togglePlayback}
              aria-label={status === "playing" ? "Pause audio" : "Play audio"}
            >
              {status === "playing" ? "Pause" : "Play"}
            </button>
            <button
              type="button"
              className="global-player-stop-control"
              onClick={stopAudio}
              aria-label="Stop audio"
            >
              Stop
            </button>
            <button type="button" onClick={playNext} aria-label="Next audio">
              ›
            </button>
            <button
              type="button"
              className="global-player-close-control"
              onClick={closeAudio}
              aria-label="Close audio player"
            >
              ×
            </button>
          </div>
          <div className="global-player-progress">
            <span>{formatDuration(currentTime)}</span>
            <input
              aria-label="Audio progress"
              type="range"
              min="0"
              max={duration || 0}
              step="1"
              value={Math.min(currentTime, duration || 0)}
              disabled={!duration}
              onChange={(event) => seek(Number(event.target.value))}
            />
            <span>{formatDuration(duration)}</span>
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
                onChange={(event) => setVolume(Number(event.target.value))}
              />
            </label>
            <label>
              Speed
              <select
                aria-label="Playback speed"
                value={playbackRate}
                onChange={(event) =>
                  setPlaybackRate(Number(event.target.value))
                }
              >
                {[0.75, 1, 1.25, 1.5, 2].map((rate) => (
                  <option key={rate} value={rate}>
                    {rate}×
                  </option>
                ))}
              </select>
            </label>
            {status === "loading" ? <span>Loading…</span> : null}
            {status === "error" ? (
              <span role="status">This audio source is unavailable.</span>
            ) : null}
          </div>
        </aside>
      ) : null}
    </AudioPlayerContext.Provider>
  );
}
