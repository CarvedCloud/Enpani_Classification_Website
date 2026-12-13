"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function SyncNow() {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();
  async function sync() {
    setPending(true);
    setMessage("Retrieving both worksheets…");
    try {
      const response = await fetch("/api/private-preview/sync", {
        method: "POST",
        cache: "no-store",
      });
      if (response.ok) {
        setMessage("Both worksheets synced successfully.");
        router.refresh();
      } else if (response.status === 429)
        setMessage("A sync is running or ran recently. Please wait a minute.");
      else if (response.status === 401 || response.status === 403)
        setMessage("Sign in to Private Preview to sync.");
      else {
        setMessage("Sync failed. The last successful snapshot was kept.");
        router.refresh();
      }
    } catch {
      setMessage(
        "Could not confirm sync. Check your connection and try again.",
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <section aria-label="Worksheet sync">
      <button
        type="button"
        className="audio-play-button"
        onClick={sync}
        disabled={pending}
      >
        {pending ? "Syncing…" : "Sync Now"}
      </button>
      <p className="section-copy" role="status">
        {message}
      </p>
    </section>
  );
}
