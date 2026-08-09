import { describe, expect, it } from "vitest";

import {
  formatDuration,
  getDirectAudioSource,
  getYouTubeEmbedUrl,
  getYouTubeSources,
} from "@/lib/audio/source-utils";
import { audioSourceSchema, importedAudioSchema } from "@/lib/domain/audio";

describe("audio sources", () => {
  it("allows direct playback and YouTube sources on the same audio", () => {
    const sources = [
      {
        id: "direct",
        kind: "direct-audio",
        url: "https://media.example.org/audio.mp3",
        mediaType: "audio/mpeg",
      },
      {
        id: "youtube",
        kind: "youtube",
        url: "https://www.youtube.com/watch?v=example",
      },
    ];

    expect(audioSourceSchema.array().parse(sources)).toEqual(sources);
  });

  it("allows an audio to remain unplayable until source enrichment arrives", () => {
    const audio = importedAudioSchema.parse({
      id: "audio_pending",
      sourceRow: 2,
      title: "Pending source",
      slug: "pending-source",
      sources: [],
    });

    expect(audio.sources).toEqual([]);
  });

  it("selects direct playback and YouTube sources without conflating them", () => {
    const sources = [
      {
        id: "direct",
        kind: "direct-audio",
        url: "https://media.example.org/audio.mp3",
      },
      {
        id: "youtube",
        kind: "youtube",
        url: "https://www.youtube.com/watch?v=example",
      },
    ];

    expect(getDirectAudioSource({ sources })?.id).toBe("direct");
    expect(getYouTubeSources({ sources }).map((source) => source.id)).toEqual([
      "youtube",
    ]);
  });

  it("formats known and unavailable durations for the player", () => {
    expect(formatDuration(65)).toBe("1:05");
    expect(formatDuration(3665)).toBe("1:01:05");
    expect(formatDuration(Number.NaN)).toBe("0:00");
  });

  it("converts supplied YouTube links to privacy-enhanced video embeds", () => {
    expect(
      getYouTubeEmbedUrl({
        id: "featured",
        kind: "youtube",
        url: "https://youtu.be/Ev8glKNEs5M",
      }),
    ).toBe("https://www.youtube-nocookie.com/embed/Ev8glKNEs5M");
    expect(
      getYouTubeEmbedUrl({
        id: "not-youtube",
        kind: "external",
        url: "https://example.org/watch",
      }),
    ).toBeUndefined();
  });
});
