"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { hidesNav, isScene } from "./routeChrome";

// Must match page-leave's duration in globals.css.
const LEAVE_MS = 220;

// HOME and Projects share one scene that transitions itself by scrolling, so
// they count as the same page here.
const pageKey = (pathname: string) => (isScene(pathname) ? "scene" : pathname);

// Fades the old page out, then the new one in. Entering is pure CSS: the
// wrapper is keyed by page, so each new page mounts and plays .page-enter.
// Leaving needs the old page to linger, so clicks on internal links are held
// for LEAVE_MS before navigating. (Back/forward can't be held; those just
// play the enter half.)
export default function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "";
  const key = pageKey(pathname);
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    let timer: number | undefined;

    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;
      if (link.target && link.target !== "_self") return;
      const url = new URL(link.href);
      if (url.origin !== location.origin || pageKey(url.pathname) === key) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      // next/link leaves a click alone once its default is prevented.
      e.preventDefault();
      ref.current?.setAttribute("data-leaving", "");
      // Nav sits outside the page, so it only fades when it's about to go.
      if (hidesNav(url.pathname)) root.setAttribute("data-nav-leaving", "");
      window.clearTimeout(timer);
      timer = window.setTimeout(
        () => router.push(url.pathname + url.search + url.hash, { scroll: false }),
        LEAVE_MS
      );
    };

    // Capture, to run before next/link's own handler.
    document.addEventListener("click", onClick, { capture: true });
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("click", onClick, { capture: true });
      root.removeAttribute("data-nav-leaving");
    };
  }, [key, router]);

  return (
    <div
      key={key}
      ref={ref}
      className={key === "scene" ? "page-enter" : "page-enter page-focus"}
    >
      {children}
    </div>
  );
}
