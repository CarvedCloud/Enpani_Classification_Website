import type { AudioSource, PublicAudio } from "@/lib/domain/audio";
import {
  getDirectAudioSource,
  getYouTubeEmbedUrl,
  getYouTubeSources,
} from "./source-utils";

export type QueueEntry = { audio: PublicAudio; partName?: string };
export type PlaybackStatus =
  "idle" | "loading" | "playing" | "paused" | "blocked";
export type PlaybackSummary = {
  label: string;
  completed: number;
  skipped: { audio: PublicAudio; reason: string }[];
  stopped: boolean;
};
export type PlaybackSnapshot = {
  queue: readonly QueueEntry[];
  index: number;
  status: PlaybackStatus;
  kind: "direct-audio" | "youtube" | null;
  time: number;
  duration: number;
  label: string;
  summary: PlaybackSummary | null;
};
export type TransportEvents = {
  playing: () => void;
  paused: () => void;
  loading: () => void;
  ended: () => void;
  error: () => void;
  blocked: () => void;
  progress: (time: number, duration: number) => void;
};
export type MediaTransport = {
  play: () => void;
  pause: () => void;
  seek: (seconds: number) => void;
  volume: (value: number) => void;
  rate: (value: number) => void;
  destroy: () => void;
};
export type TransportFactory = (
  source: AudioSource,
  events: TransportEvents,
) => MediaTransport;

export function supportedSources(audio: PublicAudio): AudioSource[] {
  const direct = getDirectAudioSource(audio);
  const video = getYouTubeSources(audio).find((s) => getYouTubeEmbedUrl(s));
  return [...(direct ? [direct] : []), ...(video ? [video] : [])];
}

export function playbackCounts(audios: readonly PublicAudio[]) {
  const all = new Set<string>();
  const available = new Set<string>();
  for (const audio of audios) {
    all.add(audio.id);
    if (supportedSources(audio).length) available.add(audio.id);
  }
  const total = all.size;
  const playable = available.size;
  return {
    playable,
    label: `${total} ${total === 1 ? "EnPani" : "EnPanis"} · ${playable} available to play`,
  };
}

export function mediaAvailability(audio: PublicAudio): string {
  const sources = supportedSources(audio);
  const audioLink = sources.some((source) => source.kind === "direct-audio");
  const videoLink = sources.some((source) => source.kind === "youtube");
  return audioLink && videoLink
    ? "Audio and video available"
    : audioLink
      ? "Audio available"
      : videoLink
        ? "Video available"
        : "Media yet to be added";
}

/** One controller owns every transport. Generation guards discard late events
 * and rejected promises from media that has already been replaced. */
export class PlaybackSession {
  private snapshot: PlaybackSnapshot = {
    queue: [],
    index: -1,
    status: "idle",
    kind: null,
    time: 0,
    duration: 0,
    label: "",
    summary: null,
  };
  private listeners = new Set<() => void>();
  private transport?: MediaTransport;
  private generation = 0;
  private timer?: ReturnType<typeof setTimeout>;
  private completed = new Set<number>();
  private skipped = new Map<number, { audio: PublicAudio; reason: string }>();
  private sourceIndex = 0;
  private volumeValue = 1;
  private rateValue = 1;
  private externalVideos = 0;
  externalVideoActive = () => this.externalVideos > 0;
  suspendForExternalVideo = () => {
    this.externalVideos++;
    if (this.transport) this.pause();
    let released = false;
    return () => {
      if (!released) {
        released = true;
        this.externalVideos--;
      }
    };
  };
  constructor(
    private factory: TransportFactory,
    private timeoutMs = 30000,
  ) {}
  setTransportFactory(factory: TransportFactory) {
    this.factory = factory;
  }
  getSnapshot = () => this.snapshot;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
  private update(patch: Partial<PlaybackSnapshot>) {
    this.snapshot = { ...this.snapshot, ...patch };
    this.listeners.forEach((fn) => fn());
  }
  private clearTimer() {
    clearTimeout(this.timer);
    this.timer = undefined;
  }
  private release() {
    this.generation++;
    this.clearTimer();
    this.transport?.destroy();
    this.transport = undefined;
  }
  private armTimeout() {
    if (this.timer) return;
    const token = this.generation;
    this.timer = setTimeout(() => {
      if (token === this.generation) this.fail();
    }, this.timeoutMs);
  }
  start(
    entries: readonly QueueEntry[],
    label = "EnPani",
    preferVideo = false,
    initialIndex = 0,
  ) {
    if (this.externalVideos) return;
    this.release();
    this.completed.clear();
    this.skipped.clear();
    this.update({
      queue: [...entries],
      index: -1,
      label,
      summary: null,
      time: 0,
      duration: 0,
      status: "idle",
      kind: null,
    });
    this.select(initialIndex, preferVideo);
  }
  private select(index: number, preferVideo = false) {
    this.release();
    const queue = this.snapshot.queue;
    while (
      index < queue.length &&
      !supportedSources(queue[index]!.audio).length
    ) {
      this.skipped.set(index, {
        audio: queue[index]!.audio,
        reason: "No supported media link",
      });
      index++;
    }
    if (index >= queue.length || index < 0) {
      this.finish(false);
      return;
    }
    this.sourceIndex =
      preferVideo && supportedSources(queue[index]!.audio).length > 1 ? 1 : 0;
    this.update({ index, time: 0, duration: 0 });
    this.loadSource();
  }
  private loadSource() {
    this.release();
    const entry = this.snapshot.queue[this.snapshot.index];
    const source = entry && supportedSources(entry.audio)[this.sourceIndex];
    if (!source) {
      this.skip("Media unavailable or could not be loaded");
      return;
    }
    const token = this.generation;
    const guarded = (fn: () => void) => () => {
      if (token === this.generation) fn();
    };
    this.update({
      status: "loading",
      kind: source.kind as "direct-audio" | "youtube",
      time: 0,
      duration: 0,
    });
    this.armTimeout();
    const events: TransportEvents = {
      playing: guarded(() => {
        if (this.externalVideos) {
          this.transport?.pause();
          return;
        }
        this.clearTimer();
        this.update({ status: "playing" });
      }),
      paused: guarded(() => {
        this.clearTimer();
        this.update({ status: "paused" });
      }),
      loading: guarded(() => {
        if (this.externalVideos) return;
        if (this.snapshot.status !== "blocked") {
          this.update({ status: "loading" });
          this.armTimeout();
        }
      }),
      blocked: guarded(() => {
        this.clearTimer();
        this.update({ status: "blocked" });
      }),
      ended: guarded(() => {
        if (this.externalVideos) return;
        this.completed.add(this.snapshot.index);
        this.skipped.delete(this.snapshot.index);
        this.select(this.snapshot.index + 1);
      }),
      error: guarded(() => {
        if (!this.externalVideos) this.fail();
      }),
      progress: (time, duration) => {
        if (token === this.generation)
          this.update({
            time: Number.isFinite(time) ? time : 0,
            duration: Number.isFinite(duration) ? duration : 0,
          });
      },
    };
    try {
      const transport = this.factory(source, events);
      if (token !== this.generation) {
        transport.destroy();
        return;
      }
      this.transport = transport;
      transport.volume(this.volumeValue);
      transport.rate(this.rateValue);
      transport.play();
    } catch {
      events.error();
    }
  }
  private fail() {
    this.sourceIndex++;
    this.loadSource();
  }
  private skip(reason: string) {
    const { index, queue } = this.snapshot;
    this.completed.delete(index);
    if (queue[index])
      this.skipped.set(index, { audio: queue[index]!.audio, reason });
    this.select(index + 1);
  }
  next = () => {
    if (this.externalVideos) return;
    if (this.snapshot.queue.length) this.skip("Skipped by listener");
  };
  previous = () => {
    if (this.externalVideos) return;
    const { index, queue } = this.snapshot;
    for (let i = index - 1; i >= 0; i--) {
      if (supportedSources(queue[i]!.audio).length) {
        this.select(i);
        return;
      }
    }
  };
  pause = () => {
    this.clearTimer();
    this.update({ status: "paused" });
    this.transport?.pause();
  };
  resume = () => {
    if (this.externalVideos || !this.transport) return;
    this.update({ status: "loading" });
    this.armTimeout();
    this.transport.play();
  };
  seek = (seconds: number) => {
    if (!Number.isFinite(seconds)) return;
    const time = Math.max(0, Math.min(seconds, this.snapshot.duration || 0));
    this.transport?.seek(time);
    this.update({ time });
  };
  volume = (value: number) => {
    this.volumeValue = Math.max(0, Math.min(1, value));
    this.transport?.volume(this.volumeValue);
  };
  rate = (value: number) => {
    this.rateValue = value;
    this.transport?.rate(value);
  };
  private finish(stopped: boolean) {
    this.release();
    this.update({
      queue: [],
      index: -1,
      status: "idle",
      kind: null,
      time: 0,
      duration: 0,
      summary: {
        label: this.snapshot.label,
        completed: this.completed.size,
        skipped: [...this.skipped.values()],
        stopped,
      },
    });
  }
  stop = () => this.finish(true);
  close = () => {
    this.release();
    this.update({
      queue: [],
      index: -1,
      status: "idle",
      kind: null,
      time: 0,
      duration: 0,
      summary: null,
    });
  };
  dispose = () => this.release();
}
