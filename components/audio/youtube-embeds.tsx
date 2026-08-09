import {
  getYouTubeEmbedUrl,
  getYouTubeSources,
} from "@/lib/audio/source-utils";
import type { PublicAudio } from "@/lib/domain/audio";

export function YouTubeEmbeds({ audio }: { audio: PublicAudio }) {
  const embeddedSources = getYouTubeSources(audio).flatMap((source) => {
    const embedUrl = getYouTubeEmbedUrl(source);
    return embedUrl ? [{ source, embedUrl }] : [];
  });

  if (!embeddedSources.length) return null;

  return (
    <section
      className="audio-detail-section audio-video-section"
      aria-labelledby="watch-enpani"
    >
      <p className="audio-list-kicker">Featured viewing</p>
      <h2 id="watch-enpani" className="section-heading">
        Watch this Enpani
      </h2>
      <div className="youtube-embed-grid">
        {embeddedSources.map(({ source, embedUrl }) => (
          <div key={source.id} className="youtube-embed-frame">
            <iframe
              src={embedUrl}
              title={`${audio.title} video`}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        ))}
      </div>
    </section>
  );
}
