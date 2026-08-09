import type { Metadata } from "next";
import type { ReactNode } from "react";

import { AudioPlayerProvider } from "@/components/audio/audio-player-provider";
import { SiteFooter } from "@/components/layout/site-footer";
import { siteMetadata } from "@/lib/site-config";
import { SiteHeader } from "@/components/layout/site-header";

import "./globals.css";

export const metadata: Metadata = siteMetadata;

// The live catalogue changes independently of deployments.
export const dynamic = "force-dynamic";

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <AudioPlayerProvider>
          <a className="skip-link" href="#main-content">
            Skip to main content
          </a>
          <SiteHeader />
          {children}
          <SiteFooter />
        </AudioPlayerProvider>
      </body>
    </html>
  );
}
