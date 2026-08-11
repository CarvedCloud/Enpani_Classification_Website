"use client";

import Image from "next/image";
import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type KeyboardEvent } from "react";

import type { TaxonomyCategory } from "@/lib/taxonomy/primary-taxonomy";

const pendingNavigation = ["About"];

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
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
  const [activeCategorySlug, setActiveCategorySlug] = useState(
    categories[0]?.slug ?? "",
  );
  const pathname = usePathname() ?? "/";
  const isHome = pathname === "/";
  const isCategories = pathname.startsWith("/categories");
  const isCollections = pathname.startsWith("/collections");
  const isNewArrivals = pathname === "/new-arrivals";
  const isSearch = pathname === "/search";
  const activeCategory =
    categories.find((category) => category.slug === activeCategorySlug) ??
    categories[0];

  function closeCategoryMenu() {
    setIsCategoryMenuOpen(false);
  }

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
          <div
            className="category-menu"
            data-open={isCategoryMenuOpen}
            onPointerEnter={() => setIsCategoryMenuOpen(true)}
            onPointerLeave={closeCategoryMenu}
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
                      <Link
                        key={category.slug}
                        href={categoryHref(category)}
                        data-active={activeCategory?.slug === category.slug}
                        onFocus={() => setActiveCategorySlug(category.slug)}
                        onPointerEnter={() =>
                          setActiveCategorySlug(category.slug)
                        }
                        onClick={closeCategoryMenu}
                      >
                        {category.name}
                      </Link>
                    ))}
                  </div>
                </div>
                <div className="category-menu-subcategories">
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
            href="/new-arrivals"
            aria-current={isNewArrivals ? "page" : undefined}
          >
            New Arrivals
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
        <Link
          className="nav-link"
          href="/new-arrivals"
          aria-current={isNewArrivals ? "page" : undefined}
          onClick={() => setIsMenuOpen(false)}
        >
          New Arrivals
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
