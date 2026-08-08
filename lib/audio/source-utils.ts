import type { AudioSource, PublicAudio } from "@/lib/domain/audio";

export function getDirectAudioSource(
  audio: Pick<PublicAudio, "sources">,
): AudioSource | undefined {
  return audio.sources.find((source) => source.kind === "direct-audio");
}

export function getYouTubeSources(
  audio: Pick<PublicAudio, "sources">,
): AudioSource[] {
  return audio.sources.filter((source) => source.kind === "youtube");
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";

  const wholeSeconds = Math.floor(seconds);
  const hours = Math.floor(wholeSeconds / 3600);
  const minutes = Math.floor((wholeSeconds % 3600) / 60);
  const remainingSeconds = wholeSeconds % 60;

  return hours
    ? `${hours}:${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`
    : `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}
