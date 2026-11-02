import type { Route } from "next";
import Link from "next/link";
import type { PublicAudio } from "@/lib/domain/audio";
import { getWrittenSections } from "@/lib/reading/written-content";

export function ReadingLinks({
  audio,
  includeListen = false,
}: {
  audio: PublicAudio;
  includeListen?: boolean;
}) {
  const sections = getWrittenSections(audio);
  if (!sections.length && !includeListen) return null;
  return (
    <div
      className="reading-links"
      aria-label={`Reading and listening options${audio.audioNumber ? ` for EnPani #${audio.audioNumber}` : ""}`}
    >
      {includeListen ? (
        <Link href={`/audio/${audio.slug}` as Route}>Listen</Link>
      ) : null}
      {sections.map((section) => (
        <Link
          key={section.id}
          href={`/read-reflect/${audio.slug}#${section.id}` as Route}
        >
          {section.linkLabel}
        </Link>
      ))}
    </div>
  );
}
