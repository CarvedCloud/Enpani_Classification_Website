import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AudioPlayerProvider } from "@/components/audio/audio-player-provider";
import { AudioSourceActions } from "@/components/audio/audio-source-actions";
import type { PublicAudio } from "@/lib/domain/audio";

const directAudio: PublicAudio = {
  id: "direct-audio",
  title: "A direct source",
  slug: "a-direct-source",
  tags: [],
  sources: [
    {
      id: "direct",
      kind: "direct-audio",
      url: "https://media.example.org/audio.mp3",
    },
  ],
};

const youtubeOnlyAudio: PublicAudio = {
  id: "youtube-audio",
  title: "A YouTube source",
  slug: "a-youtube-source",
  tags: [],
  sources: [
    {
      id: "youtube",
      kind: "youtube",
      url: "https://www.youtube.com/watch?v=example",
    },
  ],
};

const dualSourceAudio: PublicAudio = {
  ...directAudio,
  id: "dual-source-audio",
  title: "A dual-source audio",
  slug: "a-dual-source-audio",
  sources: [...directAudio.sources, ...youtubeOnlyAudio.sources],
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe("AudioSourceActions", () => {
  it("plays the direct source through the shared Enpani player", () => {
    const load = vi
      .spyOn(HTMLMediaElement.prototype, "load")
      .mockImplementation(() => undefined);
    const play = vi
      .spyOn(HTMLMediaElement.prototype, "play")
      .mockResolvedValue(undefined);

    render(
      <AudioPlayerProvider>
        <AudioSourceActions audio={directAudio} />
      </AudioPlayerProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Play audio" }));

    expect(load).toHaveBeenCalledOnce();
    expect(play).toHaveBeenCalledOnce();
    expect(document.querySelector("audio")).toHaveAttribute(
      "src",
      directAudio.sources[0]?.url,
    );
    expect(
      screen.getByRole("complementary", { name: "Audio player" }),
    ).toBeInTheDocument();
  });

  it("offers a YouTube-only source externally and does not invoke the player", () => {
    render(
      <AudioPlayerProvider>
        <AudioSourceActions audio={youtubeOnlyAudio} />
      </AudioPlayerProvider>,
    );

    const link = screen.getByRole("link", { name: "Watch on YouTube" });
    expect(link).toHaveAttribute("href", youtubeOnlyAudio.sources[0]?.url);
    expect(link).toHaveAttribute("target", "_blank");
    expect(
      screen.queryByRole("button", { name: "Play audio" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("complementary", { name: "Audio player" }),
    ).not.toBeInTheDocument();
  });

  it("offers both actions when both approved source types are available", () => {
    render(
      <AudioPlayerProvider>
        <AudioSourceActions audio={dualSourceAudio} />
      </AudioPlayerProvider>,
    );

    expect(
      screen.getByRole("button", { name: "Play audio" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Watch on YouTube" }),
    ).toHaveAttribute("href", youtubeOnlyAudio.sources[0]?.url);
  });
});
