"use client";
import {
  getYouTubeSources,
  getYouTubeEmbedUrl,
} from "@/lib/audio/source-utils";
import type { PublicAudio } from "@/lib/domain/audio";
import { useAudioPlayer } from "./audio-player-provider";

/** Video uses the same persistent controller as audio, so starting another
 * source always releases the old one and navigation cannot orphan an iframe. */
export function YouTubeEmbeds({ audio }: { audio: PublicAudio }) {
  const { playAudio } = useAudioPlayer();
  const sources = getYouTubeSources(audio).filter((s) => getYouTubeEmbedUrl(s));
  if (!sources.length) return null;
  return (
    <section
      className="audio-detail-section audio-video-section"
      aria-labelledby="watch-enpani"
    >
      <p className="audio-list-kicker">Featured viewing</p>
      <h2 id="watch-enpani" className="section-heading">
        Watch this Enpani
      </h2>
      <div className="audio-source-actions">
        {sources.map((source, index) => (
          <button
            key={source.id}
            className="audio-play-button"
            type="button"
            onClick={() =>
              playAudio({ ...audio, sources: [source] }, undefined, true)
            }
          >
            {sources.length > 1 ? `Play video ${index + 1}` : "Play video"}
          </button>
        ))}
      </div>
    </section>
  );
}
