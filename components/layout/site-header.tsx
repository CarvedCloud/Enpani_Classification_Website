"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const pendingNavigation = ["New Arrivals", "About"];

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </svg>
  );
}

function MenuIcon({ open }: { open: boolean }) {
  return open ? (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  ) : (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function SiteHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname() ?? "/";
  const isHome = pathname === "/";
  const isCategories = pathname.startsWith("/categories");
  const isCollections = pathname.startsWith("/collections");
  const isSearch = pathname === "/search";

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" href="/" aria-label="Enpani Audio Library home">
          <span className="brand-emblem" aria-hidden="true">
            <Image
              src="/images/enpani-squirrel.png"
              alt=""
              width={56}
              height={56}
              priority
            />
          </span>
          <span className="brand-lockup">
            <span className="brand-name">ENPANI</span>
            <span className="brand-subtitle">AUDIO LIBRARY</span>
            <span className="brand-tagline">
              Listen • Learn • Reflect • Live Dharma
            </span>
          </span>
        </Link>

        <nav className="desktop-nav" aria-label="Primary navigation">
          <Link
            className="nav-link"
            href="/"
            aria-current={isHome ? "page" : undefined}
          >
            Home
          </Link>
          <Link
            className="nav-link"
            href="/categories"
            aria-current={isCategories ? "page" : undefined}
          >
            Categories
          </Link>
          <Link
            className="nav-link"
            href="/collections"
            aria-current={isCollections ? "page" : undefined}
          >
            Collections
          </Link>
          {pendingNavigation.map((label) => (
            <button
              key={label}
              className="nav-pending"
              type="button"
              disabled
              aria-label={`${label} is coming soon`}
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="header-actions">
          <Link
            className="icon-button"
            href="/search"
            aria-label="Search catalogue"
            aria-current={isSearch ? "page" : undefined}
          >
            <SearchIcon />
          </Link>
          <button
            className="menu-button"
            type="button"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={isMenuOpen ? "Close navigation" : "Open navigation"}
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            <MenuIcon open={isMenuOpen} />
          </button>
        </div>
      </div>

      <nav
        id="mobile-navigation"
        className="mobile-menu"
        data-open={isMenuOpen}
        aria-label="Mobile navigation"
      >
        <Link
          className="nav-link"
          href="/"
          aria-current={isHome ? "page" : undefined}
          onClick={() => setIsMenuOpen(false)}
        >
          Home
        </Link>
        <Link
          className="nav-link"
          href="/categories"
          aria-current={isCategories ? "page" : undefined}
          onClick={() => setIsMenuOpen(false)}
        >
          Categories
        </Link>
        <Link
          className="nav-link"
          href="/collections"
          aria-current={isCollections ? "page" : undefined}
          onClick={() => setIsMenuOpen(false)}
        >
          Collections
        </Link>
        {pendingNavigation.map((label) => (
          <button
            key={label}
            className="nav-pending"
            type="button"
            disabled
            aria-label={`${label} is coming soon`}
          >
            {label}
          </button>
        ))}
      </nav>
    </header>
  );
}
