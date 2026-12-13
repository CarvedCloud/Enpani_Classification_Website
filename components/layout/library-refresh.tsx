"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** refresh() updates persistent layouts without remounting the shared player. */
export function LibraryRefresh({
  revision,
  syncedAt,
  syncWarning = null,
}: {
  revision: string;
  syncedAt: string;
  syncWarning?: string | null;
}) {
  const router = useRouter();
  useEffect(() => {
    let stopped = false,
      running = false,
      lastCheck = Date.now();
    const controller = new AbortController();
    async function check() {
      if (
        running ||
        document.visibilityState !== "visible" ||
        Date.now() - lastCheck < 60000
      )
        return;
      running = true;
      lastCheck = Date.now();
      try {
        const response = await fetch("/api/library-status", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (response.ok) {
          const status = await response.json();
          if (
            !stopped &&
            status.revision &&
            (status.syncedAt > syncedAt ||
              (status.syncedAt === syncedAt &&
                (status.syncWarning ?? null) !== syncWarning))
          )
            router.refresh();
        }
      } catch {
        /* Keep the page and player on transient network failure. */
      } finally {
        running = false;
      }
    }
    const interval = setInterval(check, 60000);
    document.addEventListener("visibilitychange", check);
    return () => {
      stopped = true;
      controller.abort();
      clearInterval(interval);
      document.removeEventListener("visibilitychange", check);
    };
  }, [revision, syncedAt, syncWarning, router]);
  return null;
}
