import type { Metadata } from "next";

const SITE_NAME = "Enpani Audio Library";
export const OFFICIAL_DISCOURSES_URL = "https://velukkudidiscourses.com/";

export function getSiteUrl(
  environment: Record<string, string | undefined> = process.env,
): URL | undefined {
  const rawValue = environment.NEXT_PUBLIC_SITE_URL?.trim();

  if (!rawValue) return undefined;

  let url: URL;

  try {
    url = new URL(rawValue);
  } catch {
    throw new Error("NEXT_PUBLIC_SITE_URL must be a valid absolute URL.");
  }

  if (!/^https?:$/.test(url.protocol) || url.pathname !== "/") {
    throw new Error(
      "NEXT_PUBLIC_SITE_URL must use http(s) and contain the site origin only.",
    );
  }

  return url;
}

export const siteUrl = getSiteUrl();
export const isPublicSiteConfigured = Boolean(siteUrl);

export const siteMetadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "A calm digital spiritual library for devotional audio and related wisdom.",
  applicationName: SITE_NAME,
  manifest: "/manifest.webmanifest",
  alternates: siteUrl ? { canonical: "/" } : undefined,
  robots: isPublicSiteConfigured
    ? { index: true, follow: true }
    : { index: false, follow: false },
};

export function absoluteSiteUrl(pathname: string): string | undefined {
  return siteUrl ? new URL(pathname, siteUrl).toString() : undefined;
}
