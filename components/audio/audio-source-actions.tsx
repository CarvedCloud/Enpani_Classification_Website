"use client";

import { getDirectAudioSource } from "@/lib/audio/source-utils";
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
    </div>
  );
}
