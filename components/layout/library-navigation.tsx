"use client";
import Link from "next/link";
import type { Route } from "next";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { NavigationItem } from "@/lib/navigation/library-navigation";
import { JourneyStatusMarker } from "@/components/collections/journey-status-marker";
import { mediaLabels } from "@/lib/videos/media-labels";
import { useAnchoredMenu } from "./anchored-menu";

function Badge({ item }: { item: NavigationItem }) {
  const badge = item.badge || (item.isNew ? "NEW" : "");
  return (
    <span className="nav-item-label">
      <span className="nav-item-title">{item.label}</span>
      <JourneyStatusMarker label={badge} />
    </span>
  );
}
function viewAll(item: NavigationItem) {
  return item.id === "new-arrivals"
    ? "View All New Arrivals"
    : item.id === "collections"
      ? "View All Collections"
      : item.id === "watch-discover"
        ? mediaLabels.exploreAll
        : item.href.startsWith("/watch-discover/")
          ? "View Entire Series"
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
  const {
    anchor: ref,
    panel,
    open,
    show,
    close: hide,
  } = useAnchoredMenu(item.id);
  const [selected, setSelected] = useState<string>();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const hover = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const openedByHover = useRef(false);
  const supportsSubmenu = (entry: NavigationItem) =>
    !!entry.children?.length || (item.id === "collections" && !!entry.subtitle);
  const firstSubmenu = item.children?.find(supportsSubmenu);
  const twoPanels = !!firstSubmenu;
  const child = item.children?.find((c) => selected === c.id) ?? firstSubmenu;
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      clearTimeout(hover.current);
    },
    [],
  );
  useEffect(() => {
    if (open) return;
    clearTimeout(timer.current);
    clearTimeout(hover.current);
    openedByHover.current = false;
  }, [open]);
  function select(id: string) {
    clearTimeout(hover.current);
    setSelected(id);
  }
  const close = () => {
    clearTimeout(timer.current);
    clearTimeout(hover.current);
    openedByHover.current = false;
    hide();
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
          show();
        }
      }}
      onPointerLeave={(e) => {
        clearTimeout(hover.current);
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
        aria-controls={open ? `menu-${item.id}` : undefined}
        aria-current={active ? "page" : undefined}
        onClick={() => {
          clearTimeout(timer.current);
          if (openedByHover.current) {
            openedByHover.current = false;
            show();
          } else if (open) close();
          else show();
        }}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown") return;
          event.preventDefault();
          show();
          requestAnimationFrame(() =>
            panel.current?.querySelector("a")?.focus(),
          );
        }}
      >
        {item.label} <span aria-hidden="true">⌄</span>
      </button>
      {open ? (
        <section
          ref={panel}
          id={`menu-${item.id}`}
          className={
            twoPanels
              ? "category-mega-menu library-mega-menu two-panels"
              : "category-mega-menu library-mega-menu single-panel"
          }
          aria-label={`Browse ${item.label.toLowerCase()}`}
        >
          <div className="category-menu-main">
            <p className="category-menu-kicker">
              {item.id === "categories" ? "Main Categories" : item.label}
            </p>
            <Link href={item.href as Route} onClick={close}>
              {viewAll(item)}
            </Link>
            <div
              className="category-menu-list"
              onKeyDown={listKeys}
              onPointerLeave={() => clearTimeout(hover.current)}
            >
              {item.children?.map((entry) => (
                <div
                  key={entry.id}
                  className="category-menu-row"
                  onPointerEnter={(e) => {
                    if (e.pointerType !== "mouse" || !twoPanels) return;
                    clearTimeout(hover.current);
                    hover.current = setTimeout(() => {
                      if (
                        panel.current
                          ?.querySelector(".category-menu-subcategories")
                          ?.contains(document.activeElement)
                      )
                        return;
                      select(entry.id);
                    }, 80);
                  }}
                >
                  <Link
                    href={entry.href as Route}
                    data-active={child?.id === entry.id}
                    onClick={close}
                    onFocus={() => select(entry.id)}
                  >
                    <Badge item={entry} />
                  </Link>
                  {supportsSubmenu(entry) ? (
                    <button
                      type="button"
                      className="category-expand-button"
                      aria-label={
                        item.id === "categories"
                          ? `Show subcategories for ${entry.label}`
                          : `Show items for ${entry.label}`
                      }
                      aria-expanded={child?.id === entry.id}
                      aria-controls={
                        child?.id === entry.id
                          ? `submenu-${item.id}`
                          : undefined
                      }
                      onClick={(e) => {
                        select(entry.id);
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
                          select(entry.id);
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
          {child && twoPanels ? (
            <div
              key={child.id}
              id={`submenu-${item.id}`}
              className={
                item.id === "collections" || item.id === "watch-discover"
                  ? "category-menu-subcategories journey-menu-details"
                  : "category-menu-subcategories"
              }
              onPointerEnter={() => clearTimeout(hover.current)}
            >
              <p className="category-menu-kicker">
                {item.id === "categories"
                  ? "Subcategories"
                  : item.id === "collections"
                    ? "Curated journey"
                    : item.id === "watch-discover"
                      ? mediaLabels.seriesMenu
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
              {(item.id === "collections" || item.id === "watch-discover") && (
                <Link
                  className="category-menu-current"
                  href={child.href as Route}
                  onClick={close}
                >
                  {viewAll(child)}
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
        </section>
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
              <JourneyStatusMarker label={current.badge} />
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
                <Badge item={entry} />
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
