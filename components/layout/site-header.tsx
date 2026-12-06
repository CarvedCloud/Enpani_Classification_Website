"use client";
import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { DesktopLibraryMenu, NavigationDrawer } from "./library-navigation";
import type { NavigationItem } from "@/lib/navigation/library-navigation";

export function SiteHeader({ items }: { items: NavigationItem[] }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname() ?? "/";
  useEffect(() => {
    const media = window.matchMedia(
      "(min-width: 1101px) and (hover: hover) and (pointer: fine)",
    );
    const change = () => {
      if (media.matches) setIsMenuOpen(false);
    };
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);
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
          {items.map((item) =>
            item.children ? (
              <DesktopLibraryMenu
                key={item.id}
                item={item}
                active={pathname.startsWith(item.href)}
              />
            ) : (
              <Link
                key={item.id}
                className="nav-link"
                href={item.href as Route}
                aria-current={pathname === item.href ? "page" : undefined}
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>
        <div className="header-actions">
          <Link
            className="icon-button"
            href="/search"
            aria-label="Search catalogue"
            aria-current={pathname === "/search" ? "page" : undefined}
          >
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
          </Link>
          <button
            className="menu-button"
            type="button"
            aria-expanded={isMenuOpen}
            aria-controls={isMenuOpen ? "mobile-navigation" : undefined}
            aria-label="Open navigation"
            onClick={() => setIsMenuOpen(true)}
          >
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
          </button>
        </div>
      </div>
      {isMenuOpen ? (
        <NavigationDrawer items={items} onClose={() => setIsMenuOpen(false)} />
      ) : null}
    </header>
  );
}
