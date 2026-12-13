import type { Metadata } from "next";
import type { ReactNode } from "react";

import { AudioPlayerProvider } from "@/components/audio/audio-player-provider";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { liveLibraryRepository } from "@/lib/data/live-library-repository";
import { siteMetadata } from "@/lib/site-config";
import { buildLibraryNavigation } from "@/lib/navigation/library-navigation";
import { librarySyncWarning } from "@/lib/data/google/live-enpani-library";
import { LibraryRefresh } from "@/components/layout/library-refresh";
import { previewSession } from "@/lib/preview/access";
import { PreviewToolbar } from "@/components/preview/preview-access";

import "./globals.css";

export const metadata: Metadata = siteMetadata;

// The live catalogue changes independently of deployments.
export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const [library, preview] = await Promise.all([
    liveLibraryRepository.get(),
    previewSession(),
  ]);
  const navigation = buildLibraryNavigation(library);
  const syncWarning = librarySyncWarning(library.syncedAt);

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <AudioPlayerProvider>
          <a className="skip-link" href="#main-content">
            Skip to main content
          </a>
          <LibraryRefresh
            revision={library.revision}
            syncedAt={library.syncedAt}
            syncWarning={syncWarning}
          />
          <SiteHeader items={navigation} />
          {preview && (
            <PreviewToolbar key={preview.id} expiresAt={preview.expiresAt} />
          )}
          {children}
          <SiteFooter syncedAt={library.syncedAt} syncWarning={syncWarning} />
        </AudioPlayerProvider>
      </body>
    </html>
  );
}
