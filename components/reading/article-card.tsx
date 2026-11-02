import type { Route } from "next";
import Link from "next/link";
import type { PublicAudio } from "@/lib/domain/audio";
import { getWrittenSections } from "@/lib/reading/written-content";
import { matchingSearchFields } from "@/lib/search/catalogue-search";

export function ArticleCard({
  audio,
  query = "",
}: {
  audio: PublicAudio;
  query?: string;
}) {
  const sections = getWrittenSections(audio);
  const preview = sections[0];
  return (
    <article className="reading-card">
      <p className="audio-number">
        {audio.audioNumber ? `EnPani #${audio.audioNumber}` : "EnPani"}
      </p>
      <h2 className="reading-card-title">
        <Link href={`/read-reflect/${audio.slug}` as Route}>{audio.title}</Link>
      </h2>
      {audio.translatedTitle && audio.translatedTitle !== audio.title ? (
        <p className="taxonomy-audio-translation">{audio.translatedTitle}</p>
      ) : null}
      <p className="taxonomy-audio-taxonomy">
        {[audio.mainCategory, audio.subcategory].filter(Boolean).join(" · ")}
      </p>
      {preview ? (
        <p className="reading-preview" lang={preview.language}>
          {preview.content}
        </p>
      ) : null}
      <p className="reading-formats">
        {sections.map((section) => section.label).join(" · ")}
      </p>
      {query ? (
        <p className="search-match">
          Matched: {matchingSearchFields(audio, query).join(", ")}
        </p>
      ) : null}
      <Link
        className="reading-card-link"
        href={`/read-reflect/${audio.slug}` as Route}
      >
        Read{" "}
        <span className="sr-only">
          EnPani {audio.audioNumber ?? audio.title}
        </span>
        <span aria-hidden="true"> →</span>
      </Link>
    </article>
  );
}
