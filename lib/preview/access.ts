import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { PREVIEW_COOKIE, checkSession } from "./session";
import { getEditorialLibrarySnapshot } from "@/lib/data/google/live-enpani-library";
import {
  safeRelatedLink,
  sanitizeMediaLinks,
} from "@/lib/data/google/publication";
import { previewMediaGroups } from "@/lib/videos/sheet-media";

export const previewSession = cache(async () =>
  checkSession((await cookies()).get(PREVIEW_COOKIE)?.value),
);

export async function requirePreview() {
  const session = await previewSession();
  if (!session) notFound();
  return session;
}

export async function previewLibrary() {
  await requirePreview();
  const data = await getEditorialLibrarySnapshot();
  const related = (value: string | undefined) => {
    const link = safeRelatedLink(
      value,
      data.collections,
      [],
      data.media?.groups,
      true,
    );
    if (!link?.startsWith("/collections/")) return link;
    const slug = link.slice("/collections/".length).split(/[?#]/)[0];
    return data.collections.some(
      (c) => c.slug === slug && c.status === "hidden",
    )
      ? link.replace("/collections/", "/private-preview/journeys/")
      : link;
  };
  return {
    audios: data.audios,
    media: data.media && {
      modern: data.media.modern,
      groups: sanitizeMediaLinks(
        previewMediaGroups(data.media.groups),
        related,
      ),
    },
    collections: data.collections.filter((c) => c.status === "hidden"),
    videos: data.videos
      .filter((v) => v.hidden)
      .map((v) => ({ ...v, related: related(v.related) })),
  };
}
