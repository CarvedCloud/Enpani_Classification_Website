"use client";

import {
  getDirectAudioSource,
  getYouTubeSources,
} from "@/lib/audio/source-utils";
import type { PublicAudio } from "@/lib/domain/audio";

import { useAudioPlayer } from "@/components/audio/audio-player-provider";

export function AudioSourceActions({
  audio,
  queue = [audio],
}: {
  audio: PublicAudio;
  queue?: readonly PublicAudio[];
}) {
  const { currentAudio, playAudio, status, togglePlayback } = useAudioPlayer();
  const directAudioSource = getDirectAudioSource(audio);
  const youTubeSources = getYouTubeSources(audio);
  const isCurrentAudio = currentAudio?.id === audio.id;

  return (
    <div className="audio-source-actions">
      {directAudioSource ? (
        <button
          type="button"
          className="audio-play-button"
          onClick={() =>
            isCurrentAudio ? togglePlayback() : playAudio(audio, queue)
          }
        >
          {isCurrentAudio && status === "playing"
            ? "Pause audio"
            : "Play audio"}
        </button>
      ) : null}
      {youTubeSources.map((source) => (
        <a
          key={source.id}
          className="youtube-link"
          href={source.url}
          target="_blank"
          rel="noreferrer"
        >
          {source.label ?? "Watch on YouTube"}
        </a>
      ))}
    </div>
  );
}
