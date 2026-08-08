"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: Readonly<{ error: Error & { digest?: string }; reset: () => void }>) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="main-content" className="system-page">
      <p className="eyebrow">Library notice</p>
      <h1 className="catalogue-title">The library could not be reached</h1>
      <p className="catalogue-intro">
        Please try again. If this continues, the catalogue source may be
        temporarily unavailable.
      </p>
      <button className="system-page-retry" type="button" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
