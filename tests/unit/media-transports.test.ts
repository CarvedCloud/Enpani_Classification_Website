import { afterEach, expect, it, vi } from "vitest";
import { audioTransport, youtubeTransport } from "@/lib/audio/media-transports";
import type { TransportEvents } from "@/lib/audio/playback-session";
import type { YouTubeAPI, YouTubePlayer } from "@/lib/audio/youtube-api";
const callbacks = (): TransportEvents => ({
  playing: vi.fn(),
  paused: vi.fn(),
  loading: vi.fn(),
  ended: vi.fn(),
  error: vi.fn(),
  blocked: vi.fn(),
  progress: vi.fn(),
});
afterEach(() => {
  vi.restoreAllMocks();
  delete window.YT;
});
it("native transport distinguishes blocked autoplay and disconnects old event listeners", async () => {
  vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  vi.spyOn(HTMLMediaElement.prototype, "play").mockRejectedValue(
    new DOMException("Gesture needed", "NotAllowedError"),
  );
  const element = document.createElement("audio");
  const events = callbacks();
  const transport = audioTransport(
    element,
    {
      id: "one",
      kind: "direct-audio",
      url: "https://media.example.org/one.mp3",
    },
    events,
  );
  transport.play();
  await Promise.resolve();
  expect(events.blocked).toHaveBeenCalledOnce();
  expect(events.error).not.toHaveBeenCalled();
  element.dispatchEvent(new Event("playing"));
  expect(events.playing).toHaveBeenCalledOnce();
  transport.destroy();
  element.dispatchEvent(new Event("ended"));
  expect(events.ended).not.toHaveBeenCalled();
  expect(element.getAttribute("src")).toBeNull();
});
it("YouTube transport forwards ready, ended, error, blocked and seeking to the shared controller", async () => {
  let options: ConstructorParameters<YouTubeAPI["Player"]>[1];
  const player: YouTubePlayer = {
    playVideo: vi.fn(),
    pauseVideo: vi.fn(),
    seekTo: vi.fn(),
    setVolume: vi.fn(),
    setPlaybackRate: vi.fn(),
    getCurrentTime: () => 12,
    getDuration: () => 100,
    destroy: vi.fn(),
  };
  window.YT = {
    Player: class {
      constructor(_element: HTMLElement, config: typeof options) {
        options = config;
        return player;
      }
    } as unknown as YouTubeAPI["Player"],
  };
  const events = callbacks();
  const host = document.createElement("div");
  const transport = youtubeTransport(
    host,
    { id: "v", kind: "youtube", url: "https://youtu.be/ABCDEFGHIJK" },
    events,
  );
  await Promise.resolve();
  options!.events.onReady({ target: player });
  expect(player.playVideo).toHaveBeenCalledOnce();
  options!.events.onStateChange({ data: 1 });
  expect(events.playing).toHaveBeenCalledOnce();
  options!.events.onStateChange({ data: 0 });
  expect(events.ended).toHaveBeenCalledOnce();
  options!.events.onError();
  expect(events.error).toHaveBeenCalledOnce();
  options!.events.onAutoplayBlocked();
  expect(events.blocked).toHaveBeenCalledOnce();
  transport.seek(30);
  expect(player.seekTo).toHaveBeenCalledWith(30, true);
  transport.pause();
  expect(player.pauseVideo).toHaveBeenCalledOnce();
  transport.destroy();
  expect(player.destroy).toHaveBeenCalledOnce();
  options!.events.onStateChange({ data: 0 });
  expect(events.ended).toHaveBeenCalledOnce();
});
