import type { AudioSource } from "@/lib/domain/audio";
import { getYouTubeEmbedUrl } from "./source-utils";
import type { MediaTransport, TransportEvents } from "./playback-session";
import { loadYouTubeAPI, type YouTubePlayer } from "./youtube-api";

export function audioTransport(
  element: HTMLAudioElement,
  source: AudioSource,
  events: TransportEvents,
): MediaTransport {
  const handlers: Record<string, EventListener> = {
    playing: events.playing,
    pause: events.paused,
    ended: events.ended,
    error: events.error,
    waiting: events.loading,
    stalled: events.loading,
    timeupdate: () => events.progress(element.currentTime, element.duration),
    durationchange: () =>
      events.progress(element.currentTime, element.duration),
  };
  Object.entries(handlers).forEach(([name, fn]) =>
    element.addEventListener(name, fn),
  );
  element.src = source.url;
  element.load();
  let active = true;
  return {
    play: () => {
      void element.play().catch((error) => {
        if (!active) return;
        if (error?.name === "NotAllowedError") events.blocked();
        else if (error?.name !== "AbortError") events.error();
      });
    },
    pause: () => element.pause(),
    seek: (seconds) => {
      element.currentTime = seconds;
    },
    volume: (value) => {
      element.volume = value;
    },
    rate: (value) => {
      element.playbackRate = value;
    },
    destroy: () => {
      active = false;
      Object.entries(handlers).forEach(([name, fn]) =>
        element.removeEventListener(name, fn),
      );
      element.pause();
      element.currentTime = 0;
      element.removeAttribute("src");
      element.load();
    },
  };
}

export function youtubeTransport(
  host: HTMLElement,
  source: AudioSource,
  events: TransportEvents,
): MediaTransport {
  let player: YouTubePlayer | undefined;
  let active = true;
  let ready = false;
  let wantsPlay = true;
  let volume = 1;
  let rate = 1;
  const mount = document.createElement("div");
  host.replaceChildren(mount);
  const interval = setInterval(() => {
    if (ready && player)
      events.progress(player.getCurrentTime(), player.getDuration());
  }, 500);
  void loadYouTubeAPI()
    .then((api) => {
      if (!active) return;
      const videoId = getYouTubeEmbedUrl(source)!.split("/").pop()!;
      player = new api.Player(mount, {
        host: "https://www.youtube-nocookie.com",
        videoId,
        playerVars: {
          playsinline: 1,
          autoplay: 0,
          origin: window.location.origin,
          rel: 0,
        },
        events: {
          onReady: (event) => {
            if (!active) return;
            player = event.target;
            ready = true;
            player.setVolume(volume * 100);
            player.setPlaybackRate(rate);
            if (wantsPlay) player.playVideo();
          },
          onStateChange: (event) => {
            if (!active) return;
            if (event.data === 0) events.ended();
            if (event.data === 1) events.playing();
            if (event.data === 2) events.paused();
            if (event.data === 3) events.loading();
          },
          onError: () => {
            if (active) events.error();
          },
          onAutoplayBlocked: () => {
            if (active) events.blocked();
          },
        },
      });
    })
    .catch(() => {
      if (active) events.error();
    });
  return {
    play: () => {
      wantsPlay = true;
      if (ready) player?.playVideo();
    },
    pause: () => {
      wantsPlay = false;
      if (ready) player?.pauseVideo();
    },
    seek: (seconds) => {
      if (ready) player?.seekTo(seconds, true);
    },
    volume: (value) => {
      volume = value;
      if (ready) player?.setVolume(value * 100);
    },
    rate: (value) => {
      rate = value;
      if (ready) player?.setPlaybackRate(value);
    },
    destroy: () => {
      active = false;
      clearInterval(interval);
      player?.destroy();
      host.replaceChildren();
    },
  };
}
