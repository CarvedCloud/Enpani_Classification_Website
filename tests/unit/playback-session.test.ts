import { beforeEach, afterEach, describe, it, expect, vi } from "vitest";
import {
  PlaybackSession,
  type TransportEvents,
  type MediaTransport,
} from "@/lib/audio/playback-session";
import type { PublicAudio } from "@/lib/domain/audio";
const record = (id: string, kinds: string[]): PublicAudio => ({
  id,
  title: `Record ${id}`,
  audioNumber: id,
  slug: id,
  tags: [],
  sources: kinds.map((kind) => ({
    id: kind,
    kind,
    url:
      kind === "youtube"
        ? "https://youtu.be/ABCDEFGHIJK"
        : `https://media.example.org/${id}.mp3`,
  })),
});
describe("shared mixed-media playback session", () => {
  let session: PlaybackSession;
  let events: TransportEvents[];
  let media: MediaTransport[];
  let kinds: string[];
  beforeEach(() => {
    vi.useFakeTimers();
    events = [];
    media = [];
    kinds = [];
    session = new PlaybackSession((source, callbacks) => {
      events.push(callbacks);
      kinds.push(source.kind);
      const transport = {
        play: vi.fn(),
        pause: vi.fn(),
        seek: vi.fn(),
        volume: vi.fn(),
        rate: vi.fn(),
        destroy: vi.fn(),
      };
      media.push(transport);
      return transport;
    }, 1000);
  });
  afterEach(() => {
    session.dispose();
    vi.useRealTimers();
  });
  it("prefers audio, advances across media/parts, skips empty rows and finishes", () => {
    session.start(
      [
        { audio: record("1", ["direct-audio", "youtube"]), partName: "First" },
        { audio: record("2", []) },
        { audio: record("3", ["youtube"]), partName: "Second" },
        { audio: record("4", ["direct-audio"]) },
      ],
      "Journey",
    );
    expect(kinds).toEqual(["direct-audio"]);
    events[0]!.ended();
    expect(
      session.getSnapshot().queue[session.getSnapshot().index]?.partName,
    ).toBe("Second");
    expect(kinds).toEqual(["direct-audio", "youtube"]);
    expect(media[0]!.destroy).toHaveBeenCalledOnce();
    events[1]!.ended();
    events[2]!.ended();
    expect(session.getSnapshot().queue).toEqual([]);
    expect(session.getSnapshot().summary).toMatchObject({
      completed: 3,
      skipped: [{ audio: { id: "2" } }],
      stopped: false,
    });
  });
  it("falls back audio to video, then skips failures/timeouts with no infinite loop", () => {
    session.start([
      { audio: record("1", ["direct-audio", "youtube"]) },
      { audio: record("2", ["youtube"]) },
    ]);
    events[0]!.error();
    expect(kinds).toEqual(["direct-audio", "youtube"]);
    events[1]!.error();
    vi.advanceTimersByTime(1001);
    expect(
      session.getSnapshot().summary?.skipped.map((s) => s.audio.id),
    ).toEqual(["1", "2"]);
  });
  it("pause/resume retains position and queue; stop clears both and cancels stale events", () => {
    session.start([
      { audio: record("1", ["direct-audio"]) },
      { audio: record("2", ["youtube"]) },
    ]);
    events[0]!.progress(45, 100);
    session.pause();
    session.resume();
    expect(session.getSnapshot()).toMatchObject({ index: 0, time: 45 });
    session.seek(70);
    expect(media[0]!.seek).toHaveBeenCalledWith(70);
    session.stop();
    events[0]!.ended();
    expect(session.getSnapshot()).toMatchObject({
      queue: [],
      time: 0,
      kind: null,
      status: "idle",
    });
    expect(session.getSnapshot().summary?.stopped).toBe(true);
  });
  it("does not skip or complete autoplay-blocked media; resume retries", () => {
    session.start([{ audio: record("1", ["youtube"]) }]);
    events[0]!.blocked();
    vi.advanceTimersByTime(10000);
    expect(session.getSnapshot().status).toBe("blocked");
    expect(session.getSnapshot().summary).toBeNull();
    session.resume();
    expect(media[0]!.play).toHaveBeenCalledTimes(2);
    events[0]!.playing();
    expect(session.getSnapshot().status).toBe("playing");
  });
  it("suspends Enpani playback for an external video without losing position or automatically resuming", () => {
    session.start([
      { audio: record("1", ["direct-audio"]) },
      { audio: record("2", ["youtube"]) },
    ]);
    events[0]!.progress(12, 100);
    const release = session.suspendForExternalVideo();
    expect(session.getSnapshot()).toMatchObject({
      status: "paused",
      index: 0,
      time: 12,
    });
    session.resume();
    session.next();
    events[0]!.ended();
    expect(media[0]!.play).toHaveBeenCalledTimes(1);
    expect(session.getSnapshot().index).toBe(0);
    release();
    expect(session.getSnapshot().status).toBe("paused");
    session.resume();
    expect(media[0]!.play).toHaveBeenCalledTimes(2);
  });
  it("part queues stop at their own end and replacements cannot advance old sessions", () => {
    session.start([{ audio: record("1", ["youtube"]) }], "Part One");
    events[0]!.ended();
    expect(session.getSnapshot().summary?.completed).toBe(1);
    session.start([
      { audio: record("2", ["direct-audio"]) },
      { audio: record("3", ["direct-audio"]) },
    ]);
    const old = events[1]!;
    session.start([{ audio: record("4", ["youtube"]) }]);
    old.ended();
    expect(session.getSnapshot().queue[0]?.audio.id).toBe("4");
    expect(media[1]!.destroy).toHaveBeenCalledOnce();
  });
  it("supports previous/next, video-to-video, volume/speed, and all-empty sessions", () => {
    session.start([
      { audio: record("1", ["youtube"]) },
      { audio: record("2", ["youtube"]) },
    ]);
    session.next();
    expect(session.getSnapshot().index).toBe(1);
    session.previous();
    expect(session.getSnapshot().index).toBe(0);
    session.volume(0.5);
    session.rate(1.25);
    expect(media.at(-1)?.volume).toHaveBeenLastCalledWith(0.5);
    expect(media.at(-1)?.rate).toHaveBeenLastCalledWith(1.25);
    session.start([{ audio: record("3", []) }]);
    expect(session.getSnapshot().summary?.skipped).toHaveLength(1);
  });
});
