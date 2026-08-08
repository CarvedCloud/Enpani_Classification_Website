import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main-content" className="system-page">
      <p className="eyebrow">Not found</p>
      <h1 className="catalogue-title">This page is not in the library</h1>
      <p className="catalogue-intro">
        The address may be incomplete, or this item is not currently available.
      </p>
      <div className="system-page-actions">
        <Link href="/categories">Browse categories</Link>
        <Link href="/search">Search the catalogue</Link>
      </div>
    </main>
  );
}
