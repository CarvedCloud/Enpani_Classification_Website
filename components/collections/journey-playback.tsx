"use client";
import type { QueueEntry } from "@/lib/audio/playback-session";
import {
  supportedSources,
  mediaAvailability,
  playbackCounts,
} from "@/lib/audio/playback-session";
import { useAudioPlayer } from "@/components/audio/audio-player-provider";
import type { PublicAudio } from "@/lib/domain/audio";

export function JourneyPlayback({
  entries,
  label,
  part = false,
  buttonLabel,
}: {
  entries: QueueEntry[];
  label: string;
  part?: boolean;
  buttonLabel?: string;
}) {
  const { playJourney } = useAudioPlayer();
  const { playable, label: counts } = playbackCounts(
    entries.map(({ audio }) => audio),
  );
  return (
    <div className="journey-playback">
      <p>{counts}</p>
      <button
        type="button"
        className="audio-play-button"
        disabled={!playable}
        onClick={() => playJourney(entries, label)}
      >
        {buttonLabel ?? (part ? "Play This Part" : "Play Entire Journey")}
      </button>
    </div>
  );
}

export function JourneyAudioStatus({
  audio,
  partName,
}: {
  audio: PublicAudio;
  partName?: string;
}) {
  const { currentAudio, currentPartName, status, playJourney } =
    useAudioPlayer();
  const active =
    currentAudio?.id === audio.id &&
    (!currentPartName || currentPartName === partName);
  return (
    <div className="journey-audio-status" data-playing={active || undefined}>
      <span>{mediaAvailability(audio)}</span>
      {active ? (
        <span aria-live="polite">
          {status === "playing" ? "Now playing" : "Selected in player"}
        </span>
      ) : null}
      <button
        className="journey-single-play"
        type="button"
        disabled={!supportedSources(audio).length}
        onClick={() => playJourney([{ audio, partName }], audio.title)}
      >
        Play EnPani
      </button>
    </div>
  );
}
