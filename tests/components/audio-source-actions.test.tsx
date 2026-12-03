import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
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
  cleanup();
  vi.restoreAllMocks();
});

describe("AudioSourceActions", () => {
  it("plays the direct source through the shared Enpani player", () => {
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(
      () => undefined,
    );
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

  it("offers pause, stop, and close controls for the persistent player", () => {
    const load = vi
      .spyOn(HTMLMediaElement.prototype, "load")
      .mockImplementation(() => undefined);
    const play = vi
      .spyOn(HTMLMediaElement.prototype, "play")
      .mockResolvedValue(undefined);
    const pause = vi
      .spyOn(HTMLMediaElement.prototype, "pause")
      .mockImplementation(() => undefined);

    render(
      <AudioPlayerProvider>
        <AudioSourceActions audio={directAudio} />
      </AudioPlayerProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Play audio" }));
    const audioElement = document.querySelector("audio")!;
    fireEvent.playing(audioElement);
    const player = screen.getByRole("complementary", {
      name: "Audio player",
    });

    expect(
      within(player).getByRole("button", { name: "Pause audio" }),
    ).toBeVisible();
    expect(
      within(player).getByRole("button", { name: "Stop audio" }),
    ).toBeVisible();
    expect(
      within(player).getByRole("button", { name: "Close audio player" }),
    ).toBeVisible();

    fireEvent.click(within(player).getByRole("button", { name: "Stop audio" }));
    expect(pause).toHaveBeenCalledOnce();
    expect(within(player).getByRole("status")).toHaveTextContent("Stopped");
    expect(document.querySelector("audio")).not.toHaveAttribute("src");

    fireEvent.click(
      within(player).getByRole("button", { name: "Close audio player" }),
    );
    expect(load).toHaveBeenCalledTimes(2);
    expect(play).toHaveBeenCalledOnce();
    expect(
      screen.queryByRole("complementary", { name: "Audio player" }),
    ).not.toBeInTheDocument();
  });

  it("does not create a native player for a YouTube-only source", () => {
    render(
      <AudioPlayerProvider>
        <AudioSourceActions audio={youtubeOnlyAudio} />
      </AudioPlayerProvider>,
    );

    expect(
      screen.queryByRole("button", { name: "Play audio" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("complementary", { name: "Audio player" }),
    ).not.toBeInTheDocument();
  });

  it("retains native playback for a record with both source types", () => {
    render(
      <AudioPlayerProvider>
        <AudioSourceActions audio={dualSourceAudio} />
      </AudioPlayerProvider>,
    );

    expect(
      screen.getByRole("button", { name: "Play audio" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Watch on YouTube" }),
    ).not.toBeInTheDocument();
  });
});
