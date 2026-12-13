"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAudioPlayer } from "@/components/audio/audio-player-provider";
import { useAnchoredMenu } from "@/components/layout/anchored-menu";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

const endpoint = "/api/private-preview";

export function PreviewSearchForm({
  children,
  className,
  action,
}: {
  children: ReactNode;
  className: string;
  action: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  function activate(event: FormEvent<HTMLFormElement>) {
    const field = event.currentTarget.elements.namedItem("q");
    if (
      !(field instanceof HTMLInputElement) ||
      field.value.trim().toLowerCase() !== "private preview"
    )
      return;
    event.preventDefault();
    field.value = "";
    setError("");
    dialog.current?.showModal();
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!input.current || busy) return;
    const password = input.current.value;
    input.current.value = "";
    setBusy(true);
    setError("");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (response.ok) {
        await response.json();
        dialog.current?.close();
        router.refresh();
      } else
        setError(
          response.status === 429
            ? "Too many attempts. Try again in 10 minutes."
            : response.status === 503
              ? "Private Preview is not configured."
              : "The password was not accepted.",
        );
    } catch {
      setError("Could not reach the preview service. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <form
        className={className}
        action={action}
        method="get"
        onSubmit={activate}
      >
        {children}
      </form>
      <dialog
        ref={dialog}
        className="enpani-dialog preview-dialog"
        aria-labelledby={id}
        onClose={() => {
          if (input.current) input.current.value = "";
        }}
      >
        <h2 id={id}>Private Preview</h2>
        <p>Enter the shared volunteer password to open a read-only preview.</p>
        <form method="post" action={endpoint} onSubmit={submit}>
          <label htmlFor={id + "-password"}>Preview password</label>
          <input
            id={id + "-password"}
            ref={input}
            type="password"
            required
            maxLength={512}
            autoComplete="current-password"
            autoFocus
          />
          {error && <p role="alert">{error}</p>}
          <div className="preview-dialog-actions">
            <button type="button" onClick={() => dialog.current?.close()}>
              Cancel
            </button>
            <button type="submit" className="audio-play-button" disabled={busy}>
              Enter Preview
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}

export function PreviewToolbar({ expiresAt }: { expiresAt: number }) {
  const [active, setActive] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();
  const { clearPreviewPlayback } = useAudioPlayer();
  const clearPlayback = useRef(clearPreviewPlayback);
  const { anchor, panel, open, show, close } =
    useAnchoredMenu("private-preview");
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    clearPlayback.current = clearPreviewPlayback;
  }, [clearPreviewPlayback]);
  useEffect(() => {
    let current = true;
    function end() {
      clearPlayback.current();
      setActive(false);
      router.refresh();
    }
    const timer = setTimeout(end, Math.max(0, expiresAt - Date.now()));
    async function check() {
      if (document.hidden) return;
      try {
        const response = await fetch(endpoint, { cache: "no-store" });
        if (current && response.status === 401) end();
      } catch {}
    }
    window.addEventListener("focus", check);
    const interval = setInterval(check, 30_000);
    return () => {
      current = false;
      clearTimeout(timer);
      clearInterval(interval);
      window.removeEventListener("focus", check);
    };
  }, [expiresAt, router]);
  if (!active) return null;
  async function exit() {
    try {
      const response = await fetch(endpoint, {
        method: "DELETE",
        cache: "no-store",
      });
      if (!response.ok) throw new Error();
      clearPreviewPlayback();
      setActive(false);
      // Discard any private preview history/RSC state and playback entries.
      if (location.pathname.startsWith("/private-preview"))
        location.replace("/");
      else router.refresh();
    } catch {
      setError("Could not exit preview. Please try again.");
    }
  }
  return (
    <div className="preview-toolbar">
      <span className="journey-new-badge">Preview Mode</span>
      <div
        ref={anchor}
        className="category-menu library-menu"
        data-open={open}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) close();
        }}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || !open) return;
          event.preventDefault();
          close();
          trigger.current?.focus();
        }}
      >
        <button
          ref={trigger}
          className="nav-link category-menu-trigger"
          type="button"
          aria-expanded={open}
          aria-controls={open ? "preview-menu" : undefined}
          onClick={open ? close : show}
        >
          Private Preview <span aria-hidden="true">⌄</span>
        </button>
        {open && (
          <nav
            ref={panel}
            id="preview-menu"
            className="category-mega-menu library-mega-menu single-panel preview-menu"
            aria-label="Private Preview"
          >
            <Link
              href="/private-preview#hidden-journeys"
              prefetch={false}
              onClick={close}
            >
              Hidden Curated Journeys
            </Link>
            <Link
              href="/private-preview#hidden-videos"
              prefetch={false}
              onClick={close}
            >
              Hidden Videos
            </Link>
            <button type="button" onClick={exit}>
              Exit Preview
            </button>
            {error && <p role="alert">{error}</p>}
          </nav>
        )}
      </div>
    </div>
  );
}

export function PreviewBoundary({
  children,
  expiresAt,
}: {
  children: ReactNode;
  expiresAt: number;
}) {
  const view = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let disposed = false;
    let checkId = 0;
    const hide = () => {
      checkId++;
      if (view.current) view.current.hidden = true;
    };
    const leave = () => {
      hide();
      location.replace("/");
    };
    async function verify(hideFirst: boolean) {
      if (hideFirst) hide();
      const check = ++checkId;
      if (Date.now() >= expiresAt) {
        leave();
        return;
      }
      try {
        const response = await fetch(endpoint, { cache: "no-store" });
        if (disposed || check !== checkId) return;
        if (response.status === 401) {
          leave();
          return;
        }
        if (!response.ok) throw new Error();
        if (view.current) view.current.hidden = false;
        setReady(true);
      } catch {
        if (!disposed && check === checkId) leave();
      }
    }
    const restore = () => void verify(true);
    const visibility = () => {
      if (document.hidden) hide();
      else restore();
    };
    restore();
    const expiration = setTimeout(leave, Math.max(0, expiresAt - Date.now()));
    const interval = setInterval(() => {
      if (!document.hidden) void verify(false);
    }, 30_000);
    window.addEventListener("pagehide", hide);
    window.addEventListener("pageshow", restore);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      disposed = true;
      clearTimeout(expiration);
      clearInterval(interval);
      window.removeEventListener("pagehide", hide);
      window.removeEventListener("pageshow", restore);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [expiresAt]);
  return (
    <>
      {!ready && (
        <p className="preview-pending" role="status">
          Checking Private Preview access…
        </p>
      )}
      <div ref={view} hidden>
        {children}
      </div>
    </>
  );
}
