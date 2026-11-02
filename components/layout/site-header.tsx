"use client";

import Image from "next/image";
import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { MobileCategoryBrowser } from "@/components/layout/mobile-category-browser";

import type { TaxonomyCategory } from "@/lib/taxonomy/primary-taxonomy";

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

function categoryHref(category: TaxonomyCategory): Route {
  return `/categories/${category.slug}` as Route;
}

function subcategoryHref(
  category: TaxonomyCategory,
  subcategorySlug: string,
): Route {
  return `/categories/${category.slug}?subcategory=${encodeURIComponent(
    subcategorySlug,
  )}` as Route;
}

export function SiteHeader({
  categories = [],
}: {
  categories?: TaxonomyCategory[];
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
  const [activeCategorySlug, setActiveCategorySlug] = useState(
    categories[0]?.slug ?? "",
  );
  const pathname = usePathname() ?? "/";
  const isHome = pathname === "/";
  const isCategories = pathname.startsWith("/categories");
  const isCollections = pathname.startsWith("/collections");
  const isNewArrivals = pathname === "/new-arrivals";
  const isAbout = pathname === "/about";
  const isReading = pathname.startsWith("/read-reflect");
  const isSearch = pathname === "/search";
  const activeCategory =
    categories.find((category) => category.slug === activeCategorySlug) ??
    categories[0];

  function closeCategoryMenu() {
    setIsCategoryMenuOpen(false);
  }

  useEffect(() => {
    if (!isMenuOpen && !isCategoryMenuOpen) return;
    function closeOutside(event: PointerEvent) {
      if (!headerRef.current?.contains(event.target as Node)) {
        setIsMenuOpen(false);
        setIsCategoryMenuOpen(false);
      }
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [isMenuOpen, isCategoryMenuOpen]);

  function handleCategoryMenuKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") {
      closeCategoryMenu();
      (
        event.currentTarget.querySelector(
          ".category-menu-trigger",
        ) as HTMLButtonElement | null
      )?.focus();
    }
  }

  return (
    <header
      ref={headerRef}
      className="site-header"
      onKeyDown={(event) => {
        if (event.key === "Escape" && isMenuOpen) {
          setIsMenuOpen(false);
          headerRef.current
            ?.querySelector<HTMLButtonElement>(".menu-button")
            ?.focus();
        }
      }}
    >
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
          <div
            className="category-menu"
            data-open={isCategoryMenuOpen}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") setIsCategoryMenuOpen(true);
            }}
            onPointerLeave={(event) => {
              if (
                event.pointerType === "mouse" &&
                !event.currentTarget.contains(document.activeElement)
              )
                closeCategoryMenu();
            }}
            onBlur={(event) => {
              if (
                !event.currentTarget.contains(
                  event.relatedTarget as Node | null,
                )
              )
                closeCategoryMenu();
            }}
            onKeyDown={handleCategoryMenuKeyDown}
          >
            <button
              className="nav-link category-menu-trigger"
              type="button"
              aria-expanded={isCategoryMenuOpen}
              aria-controls="category-navigation-menu"
              aria-current={isCategories ? "page" : undefined}
              onClick={() => setIsCategoryMenuOpen((open) => !open)}
            >
              Categories <span aria-hidden="true">⌄</span>
            </button>
            {isCategoryMenuOpen ? (
              <div
                id="category-navigation-menu"
                className="category-mega-menu"
                aria-label="Browse categories"
              >
                <div className="category-menu-main">
                  <p className="category-menu-kicker">Main Categories</p>
                  <Link href="/categories" onClick={closeCategoryMenu}>
                    View all categories
                  </Link>
                  <div className="category-menu-list">
                    {categories.map((category) => (
                      <div key={category.slug} className="category-menu-row">
                        <Link
                          href={categoryHref(category)}
                          data-active={activeCategory?.slug === category.slug}
                          onFocus={() => setActiveCategorySlug(category.slug)}
                          onPointerEnter={(event) => {
                            if (event.pointerType === "mouse")
                              setActiveCategorySlug(category.slug);
                          }}
                          onClick={closeCategoryMenu}
                        >
                          {category.name}
                        </Link>
                        <button
                          type="button"
                          className="category-expand-button"
                          aria-label={`Show subcategories for ${category.name}`}
                          aria-expanded={activeCategory?.slug === category.slug}
                          aria-controls="category-subcategories"
                          onFocus={() => setActiveCategorySlug(category.slug)}
                          onClick={(event) => {
                            setActiveCategorySlug(category.slug);
                            // Keyboard activation enters the selected panel directly,
                            // avoiding a trip through every remaining main category.
                            if (event.detail === 0)
                              headerRef.current
                                ?.querySelector<HTMLAnchorElement>(
                                  "#category-subcategories > a",
                                )
                                ?.focus();
                          }}
                        >
                          <span aria-hidden="true">›</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
                <div
                  id="category-subcategories"
                  className="category-menu-subcategories"
                >
                  {activeCategory ? (
                    <>
                      <p className="category-menu-kicker">Subcategories</p>
                      <Link
                        className="category-menu-current"
                        href={categoryHref(activeCategory)}
                        onClick={closeCategoryMenu}
                      >
                        {activeCategory.name}
                      </Link>
                      {activeCategory.subcategories.length ? (
                        <div className="category-menu-list">
                          {activeCategory.subcategories.map((subcategory) => (
                            <Link
                              key={subcategory.slug}
                              href={subcategoryHref(
                                activeCategory,
                                subcategory.slug,
                              )}
                              onClick={closeCategoryMenu}
                            >
                              {subcategory.name}
                            </Link>
                          ))}
                        </div>
                      ) : (
                        <p className="category-menu-empty">
                          No named subcategories yet.
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="category-menu-empty">
                      Categories are loading from the library.
                    </p>
                  )}
                </div>
              </div>
            ) : null}
          </div>
          <Link
            className="nav-link"
            href="/collections"
            aria-current={isCollections ? "page" : undefined}
          >
            Collections
          </Link>
          <Link
            className="nav-link"
            href="/read-reflect"
            aria-current={isReading ? "page" : undefined}
          >
            Read &amp; Reflect
          </Link>
          <Link
            className="nav-link"
            href="/new-arrivals"
            aria-current={isNewArrivals ? "page" : undefined}
          >
            New Arrivals
          </Link>
          <Link
            className="nav-link"
            href="/about"
            aria-current={isAbout ? "page" : undefined}
          >
            About
          </Link>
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
        <MobileCategoryBrowser
          categories={categories}
          onNavigate={() => setIsMenuOpen(false)}
        />
        <Link
          className="nav-link"
          href="/collections"
          aria-current={isCollections ? "page" : undefined}
          onClick={() => setIsMenuOpen(false)}
        >
          Collections
        </Link>
        <Link
          className="nav-link"
          href="/read-reflect"
          aria-current={isReading ? "page" : undefined}
          onClick={() => setIsMenuOpen(false)}
        >
          Read &amp; Reflect
        </Link>
        <Link
          className="nav-link"
          href="/new-arrivals"
          aria-current={isNewArrivals ? "page" : undefined}
          onClick={() => setIsMenuOpen(false)}
        >
          New Arrivals
        </Link>
        <Link
          className="nav-link"
          href="/about"
          aria-current={isAbout ? "page" : undefined}
          onClick={() => setIsMenuOpen(false)}
        >
          About
        </Link>
      </nav>
    </header>
  );
}
