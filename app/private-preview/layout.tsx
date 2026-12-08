import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PreviewBoundary } from "@/components/preview/preview-access";
import { requirePreview } from "@/lib/preview/access";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Private Preview",
  robots: { index: false, follow: false, nocache: true },
  referrer: "no-referrer",
};

export default async function Layout({ children }: { children: ReactNode }) {
  const { expiresAt } = await requirePreview();
  return <PreviewBoundary expiresAt={expiresAt}>{children}</PreviewBoundary>;
}
