import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ReadingContent } from "@/components/reading/reading-content";
import { catalogueRepository } from "@/lib/data/catalogue-repository";
import { isReadable } from "@/lib/reading/written-content";

type ReadingPageProps = { params: Promise<{ audioSlug: string }> };

export async function generateMetadata({
  params,
}: ReadingPageProps): Promise<Metadata> {
  const { audioSlug } = await params;
  const audio = await catalogueRepository.getBySlug(audioSlug);
  return audio && isReadable(audio)
    ? {
        title: `${audio.title} | Read & Reflect`,
        description: `Read available summaries and transcriptions for ${audio.audioNumber ? `EnPani #${audio.audioNumber}` : audio.title}.`,
      }
    : {};
}

export default async function ReadingPage({ params }: ReadingPageProps) {
  const { audioSlug } = await params;
  const audio = await catalogueRepository.getBySlug(audioSlug);
  if (!audio || !isReadable(audio)) notFound();
  return (
    <main id="main-content" className="catalogue-page reading-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/read-reflect">Read &amp; Reflect</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">
          EnPani {audio.audioNumber ? `#${audio.audioNumber}` : "reading"}
        </span>
      </nav>
      <article>
        <header className="reading-header">
          <p className="eyebrow">
            {audio.audioNumber
              ? `EnPani #${audio.audioNumber}`
              : "Read & Reflect"}
          </p>
          <h1 className="catalogue-title">{audio.title}</h1>
          {audio.translatedTitle && audio.translatedTitle !== audio.title ? (
            <p className="audio-detail-translation">{audio.translatedTitle}</p>
          ) : null}
          {audio.mainCategory || audio.subcategory ? (
            <dl className="audio-detail-facts">
              {audio.mainCategory ? (
                <div>
                  <dt>Main Category</dt>
                  <dd>{audio.mainCategory}</dd>
                </div>
              ) : null}
              {audio.subcategory ? (
                <div>
                  <dt>Subcategory</dt>
                  <dd>{audio.subcategory}</dd>
                </div>
              ) : null}
            </dl>
          ) : null}
        </header>
        <ReadingContent audio={audio} />
      </article>
    </main>
  );
}
