import type { Route } from "next";
import Link from "next/link";
import type { PublicAudio } from "@/lib/domain/audio";
import { getWrittenSections } from "@/lib/reading/written-content";

export function ReadingContent({ audio }: { audio: PublicAudio }) {
  const sections = getWrittenSections(audio);
  return (
    <>
      <div className="reading-actions">
        <Link
          className="audio-play-button"
          href={`/audio/${audio.slug}` as Route}
        >
          Listen to Original EnPani
        </Link>
      </div>
      <nav
        className="reading-section-nav"
        aria-label="Available written content"
      >
        {sections.map((section) => (
          <a key={section.id} href={`#${section.id}`} lang={section.language}>
            {section.label}
          </a>
        ))}
      </nav>
      <div className="reading-sections">
        {sections.map((section) => (
          <section
            key={section.id}
            id={section.id}
            lang={section.language}
            className="reading-section"
            aria-labelledby={`${section.id}-heading`}
          >
            <h2 id={`${section.id}-heading`} className="section-heading">
              {section.label}
            </h2>
            <div className="reading-text">{section.content}</div>
          </section>
        ))}
      </div>
    </>
  );
}
