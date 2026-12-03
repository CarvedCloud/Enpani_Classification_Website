import type { AudioSource, PublicAudio } from "@/lib/domain/audio";

/** Keep long Sheet-authored reading text out of client-side playback queues. */
export function toPlaybackAudio(audio: PublicAudio): PublicAudio {
  return {
    id: audio.id,
    title: audio.title,
    translatedTitle: audio.translatedTitle,
    audioNumber: audio.audioNumber,
    slug: audio.slug,
    sources: audio.sources,
    tags: [],
    speaker: audio.speaker,
    language: audio.language,
    durationSeconds: audio.durationSeconds,
  };
}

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

/** Converts supported supplied YouTube links into privacy-enhanced embed URLs. */
export function getYouTubeEmbedUrl(source: AudioSource): string | undefined {
  try {
    const url = new URL(source.url);
    const hostname = url.hostname.replace(/^www\./, "").toLowerCase();
    let videoId: string | null = null;

    if (hostname === "youtu.be") {
      videoId = url.pathname.split("/").filter(Boolean)[0] ?? null;
    } else if (
      hostname === "youtube.com" ||
      hostname === "youtube-nocookie.com" ||
      hostname === "m.youtube.com" ||
      hostname === "music.youtube.com"
    ) {
      videoId =
        url.searchParams.get("v") ??
        (/^\/(embed|shorts|live)\//.test(url.pathname)
          ? (url.pathname.split("/")[2] ?? null)
          : null);
    }

    return videoId && /^[A-Za-z0-9_-]{11}$/.test(videoId)
      ? `https://www.youtube-nocookie.com/embed/${videoId}`
      : undefined;
  } catch {
    return undefined;
  }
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
