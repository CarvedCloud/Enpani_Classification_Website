"use client";
import Link from "next/link";
import type { Route } from "next";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { NavigationItem } from "@/lib/navigation/library-navigation";

function Badge({ item }: { item: NavigationItem }) {
  const badge = item.badge || (item.isNew ? "NEW" : "");
  return (
    <>
      {item.label}
      {badge ? <span className="journey-new-badge">{badge}</span> : null}
    </>
  );
}
function viewAll(item: NavigationItem) {
  return item.id === "new-arrivals"
    ? "View All New Arrivals"
    : item.id === "collections"
      ? "View All Collections"
      : item.href.startsWith("/collections/")
        ? "View Entire Journey"
        : item.id === "categories"
          ? "View all categories"
          : `View All ${item.label}`;
}
function listKeys(event: KeyboardEvent<HTMLElement>) {
  if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
  const controls = [
    ...event.currentTarget.querySelectorAll<
      HTMLAnchorElement | HTMLButtonElement
    >("a, button"),
  ];
  const i = controls.indexOf(document.activeElement as HTMLButtonElement);
  if (i < 0) return;
  event.preventDefault();
  controls[
    event.key === "Home"
      ? 0
      : event.key === "End"
        ? controls.length - 1
        : (i + (event.key === "ArrowDown" ? 1 : -1) + controls.length) %
          controls.length
  ]?.focus();
}
export function DesktopLibraryMenu({
  item,
  active,
}: {
  item: NavigationItem;
  active: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string>();
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const openedByHover = useRef(false);
  const child =
    item.children?.find((c) => c.id === selected) ??
    item.children?.find((c) => c.children?.length) ??
    (item.id === "collections" ? item.children?.[0] : undefined);
  const hasSubmenu =
    !!child && (item.id === "collections" || !!child.children?.length);
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  useEffect(() => () => clearTimeout(timer.current), []);
  const close = () => {
    clearTimeout(timer.current);
    setOpen(false);
  };
  return (
    <div
      ref={ref}
      className="category-menu library-menu"
      data-open={open}
      onPointerEnter={(e) => {
        clearTimeout(timer.current);
        if (e.pointerType === "mouse" && !open) {
          openedByHover.current = true;
          setOpen(true);
        }
      }}
      onPointerLeave={(e) => {
        if (
          e.pointerType === "mouse" &&
          !ref.current?.contains(document.activeElement)
        )
          timer.current = setTimeout(close, 200);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          close();
          ref.current?.querySelector<HTMLButtonElement>(".nav-link")?.focus();
        }
      }}
    >
      <button
        className="nav-link category-menu-trigger"
        type="button"
        aria-expanded={open}
        aria-controls={`menu-${item.id}`}
        aria-current={active ? "page" : undefined}
        onClick={() => {
          clearTimeout(timer.current);
          if (openedByHover.current) {
            openedByHover.current = false;
            setOpen(true);
          } else setOpen((v) => !v);
        }}
      >
        {item.label} <span aria-hidden="true">⌄</span>
      </button>
      {open ? (
        <div
          id={`menu-${item.id}`}
          className={`category-mega-menu library-mega-menu${hasSubmenu ? "" : "single-panel"}`}
          aria-label={`Browse ${item.label.toLowerCase()}`}
        >
          <div className="category-menu-main">
            <p className="category-menu-kicker">
              {item.id === "categories" ? "Main Categories" : item.label}
            </p>
            <Link href={item.href as Route} onClick={close}>
              {viewAll(item)}
            </Link>
            <div className="category-menu-list" onKeyDown={listKeys}>
              {item.children?.map((entry) => (
                <div key={entry.id} className="category-menu-row">
                  <Link
                    href={entry.href as Route}
                    data-active={child?.id === entry.id}
                    onClick={close}
                    onFocus={() => setSelected(entry.id)}
                    onPointerEnter={(e) => {
                      if (e.pointerType === "mouse") setSelected(entry.id);
                    }}
                  >
                    <Badge item={entry} />
                  </Link>
                  {entry.children?.length ||
                  (item.id === "collections" && entry.children) ? (
                    <button
                      type="button"
                      className="category-expand-button"
                      aria-label={
                        item.id === "categories"
                          ? `Show subcategories for ${entry.label}`
                          : `Show items for ${entry.label}`
                      }
                      aria-expanded={child?.id === entry.id}
                      aria-controls={`submenu-${item.id}`}
                      onClick={(e) => {
                        setSelected(entry.id);
                        if (e.detail === 0)
                          requestAnimationFrame(() =>
                            ref.current
                              ?.querySelector<HTMLAnchorElement>(
                                ".category-menu-subcategories a",
                              )
                              ?.focus(),
                          );
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "ArrowRight") {
                          setSelected(entry.id);
                          requestAnimationFrame(() =>
                            ref.current
                              ?.querySelector<HTMLAnchorElement>(
                                ".category-menu-subcategories a",
                              )
                              ?.focus(),
                          );
                        }
                      }}
                    >
                      ›
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
          {child && hasSubmenu ? (
            <div
              id={`submenu-${item.id}`}
              className={
                item.id === "collections"
                  ? "category-menu-subcategories journey-menu-details"
                  : "category-menu-subcategories"
              }
            >
              <p className="category-menu-kicker">
                {item.id === "categories"
                  ? "Subcategories"
                  : item.id === "collections"
                    ? "Curated journey"
                    : "Read & Reflect"}
              </p>
              <Link
                className="category-menu-current"
                href={child.href as Route}
                onClick={close}
              >
                <Badge item={child} />
              </Link>
              {child.subtitle && (
                <p className="nav-journey-subtitle">{child.subtitle}</p>
              )}
              {item.id === "collections" && (
                <Link
                  className="category-menu-current"
                  href={child.href as Route}
                  onClick={close}
                >
                  View Entire Journey
                </Link>
              )}
              <div className="category-menu-list" onKeyDown={listKeys}>
                {child.children?.map((entry) => (
                  <Link
                    key={entry.id}
                    href={entry.href as Route}
                    onClick={close}
                  >
                    <Badge item={entry} />
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
export function NavigationDrawer({
  items,
  onClose,
}: {
  items: NavigationItem[];
  onClose: () => void;
}) {
  const [path, setPath] = useState<string[]>([]);
  const ref = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  let current: NavigationItem | undefined;
  let entries = items;
  for (const id of path) {
    current = entries.find((e) => e.id === id);
    entries = current?.children ?? [];
  }
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const background = [
      ...document.querySelectorAll<HTMLElement>(
        ".header-inner, main, .site-footer, .global-player, .preview-toolbar",
      ),
    ];
    const states = background.map((el) => el.inert);
    background.forEach((el) => {
      el.inert = true;
    });
    return () => {
      document.body.style.overflow = overflow;
      background.forEach((el, i) => {
        el.inert = states[i];
      });
      previous?.focus();
    };
  }, []);
  useEffect(() => {
    heading.current?.focus();
    ref.current?.querySelector(".drawer-scroll")?.scrollTo?.(0, 0);
  }, [path]);
  function keys(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
    if (e.key !== "Tab") return;
    const focusable = [
      ...ref.current!.querySelectorAll<HTMLElement>("a, button"),
    ];
    const first = focusable[0],
      last = focusable.at(-1);
    if (
      e.shiftKey &&
      (document.activeElement === first ||
        document.activeElement === heading.current)
    ) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first?.focus();
    }
  }
  return (
    <div
      className="drawer-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="mobile-navigation"
        className="navigation-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-heading"
        ref={ref}
        onKeyDown={keys}
      >
        <div className="drawer-heading-row">
          {path.length ? (
            <button
              type="button"
              className="drawer-control"
              aria-label="Back to previous menu"
              onClick={() => setPath((p) => p.slice(0, -1))}
            >
              ‹ Back
            </button>
          ) : null}
          <h2 id="drawer-heading" ref={heading} tabIndex={-1}>
            {current?.label ?? "Explore Enpani"}
          </h2>
          <button
            type="button"
            className="drawer-control"
            aria-label="Close navigation"
            onClick={onClose}
          >
            ×
          </button>
        </div>
        <nav
          className="drawer-scroll"
          aria-label="Mobile navigation"
          onKeyDown={listKeys}
        >
          {current && (current.subtitle || current.badge) && (
            <div className="drawer-journey-meta">
              {current.subtitle && (
                <p className="nav-journey-subtitle">{current.subtitle}</p>
              )}
              {current.badge && (
                <span className="journey-new-badge">{current.badge}</span>
              )}
            </div>
          )}
          {current ? (
            <Link
              className="drawer-view-all"
              href={current.href as Route}
              onClick={onClose}
            >
              {viewAll(current)}
            </Link>
          ) : null}
          {entries.map((entry) =>
            entry.children?.length ||
            (current?.id === "collections" && entry.children) ? (
              <button
                type="button"
                className="drawer-item"
                key={entry.id}
                onClick={() => setPath((p) => [...p, entry.id])}
              >
                <span>
                  <Badge item={entry} />
                </span>
                <span aria-hidden="true">›</span>
              </button>
            ) : (
              <Link
                key={entry.id}
                className="drawer-item"
                href={entry.href as Route}
                onClick={onClose}
              >
                <Badge item={entry} />
              </Link>
            ),
          )}
        </nav>
      </div>
    </div>
  );
}
