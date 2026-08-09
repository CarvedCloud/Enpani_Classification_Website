import type { Route } from "next";
import Link from "next/link";

import type { PublicAudio } from "@/lib/domain/audio";

type AudioListProps = {
  audios: readonly PublicAudio[];
  firstItemNumber: number;
  showTaxonomy?: boolean;
};

export function AudioList({
  audios,
  firstItemNumber,
  showTaxonomy = false,
}: AudioListProps) {
  return (
    <ol className="taxonomy-audio-list" start={firstItemNumber}>
      {audios.map((audio) => (
        <li key={audio.id} className="taxonomy-audio-item">
          <article>
            {audio.audioNumber ? (
              <p className="audio-number">Enpani #{audio.audioNumber}</p>
            ) : null}
            <h3 className="taxonomy-audio-title">
              <Link href={`/audio/${audio.slug}` as Route}>{audio.title}</Link>
            </h3>
            {audio.translatedTitle && audio.translatedTitle !== audio.title ? (
              <p className="taxonomy-audio-translation">
                {audio.translatedTitle}
              </p>
            ) : null}
            {showTaxonomy && (audio.mainCategory || audio.subcategory) ? (
              <p className="taxonomy-audio-taxonomy">
                {[audio.mainCategory, audio.subcategory]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            ) : null}
            <p className="taxonomy-audio-status">
              {audio.sources.length
                ? "Listening source available"
                : "A listening source will be added when approved."}
            </p>
          </article>
        </li>
      ))}
    </ol>
  );
}
