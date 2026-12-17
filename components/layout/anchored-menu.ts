"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

const opening = "enpani:menu-opening";

export function useAnchoredMenu(id: string) {
  const anchor = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const show = useCallback(() => {
    document.dispatchEvent(new CustomEvent(opening, { detail: id }));
    setOpen(true);
  }, [id]);

  useEffect(() => {
    if (!open) return;
    const otherMenu = (event: Event) => {
      if ((event as CustomEvent<string>).detail !== id) close();
    };
    const outside = (event: PointerEvent) => {
      if (!anchor.current?.contains(event.target as Node)) close();
    };
    document.addEventListener(opening, otherMenu);
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener(opening, otherMenu);
      document.removeEventListener("pointerdown", outside);
    };
  }, [close, id, open]);

  useLayoutEffect(() => {
    const trigger = anchor.current;
    const dropdown = panel.current;
    if (!open || !trigger || !dropdown) return;
    const position = () => {
      const viewport = window.visualViewport;
      const left = viewport?.offsetLeft ?? 0;
      const right =
        left + (viewport?.width ?? document.documentElement.clientWidth);
      const bottom =
        (viewport?.offsetTop ?? 0) + (viewport?.height ?? window.innerHeight);
      const rect = trigger.getBoundingClientRect();
      const gutter = 12;
      const x = Math.max(
        left + gutter,
        Math.min(rect.left, right - gutter - dropdown.offsetWidth),
      );
      const offset = `${x - rect.left}px`;
      const height = `${Math.max(0, bottom - rect.bottom - gutter)}px`;
      if (dropdown.style.getPropertyValue("--menu-offset") !== offset)
        dropdown.style.setProperty("--menu-offset", offset);
      if (dropdown.style.getPropertyValue("--menu-height") !== height)
        dropdown.style.setProperty("--menu-height", height);
    };
    position();
    const observe =
      typeof ResizeObserver === "function"
        ? new ResizeObserver(position)
        : undefined;
    observe?.observe(trigger);
    observe?.observe(dropdown);
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, { passive: true });
    window.visualViewport?.addEventListener("resize", position);
    window.visualViewport?.addEventListener("scroll", position);
    return () => {
      observe?.disconnect();
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position);
      window.visualViewport?.removeEventListener("resize", position);
      window.visualViewport?.removeEventListener("scroll", position);
    };
  }, [open]);

  return { anchor, panel, open, show, close };
}
