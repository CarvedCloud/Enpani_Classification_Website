import type { Metadata } from "next";
import type { ReactNode } from "react";

import { AudioPlayerProvider } from "@/components/audio/audio-player-provider";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { liveLibraryRepository } from "@/lib/data/live-library-repository";
import { siteMetadata } from "@/lib/site-config";
import { buildPrimaryTaxonomy } from "@/lib/taxonomy/primary-taxonomy";

import "./globals.css";

export const metadata: Metadata = siteMetadata;

// The live catalogue changes independently of deployments.
export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const library = await liveLibraryRepository.get();
  const categories = buildPrimaryTaxonomy(
    library.audios,
    library.taxonomyOrdering,
  );

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <AudioPlayerProvider>
          <a className="skip-link" href="#main-content">
            Skip to main content
          </a>
          <SiteHeader categories={categories} />
          {children}
          <SiteFooter />
        </AudioPlayerProvider>
      </body>
    </html>
  );
}
