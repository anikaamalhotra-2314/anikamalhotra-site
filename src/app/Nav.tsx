"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { hidesNav } from "./routeChrome";

const PAGES = [
  { href: "/", label: "Home" },
  { href: "/WORK", label: "Projects" },
  { href: "/ART", label: "Art" },
];

const LINKS = [
  { href: "https://github.com/anikaamalhotra-2314?tab=repositories", label: "GitHub" },
  { href: "https://www.linkedin.com/in/anika-malhotra-298056214/", label: "LinkedIn" },
  { href: "/Anika_Malhotra_Resume (1).pdf", label: "Resume" },
];

export default function Nav() {
  const pathname = usePathname() ?? "";
  const navRef = useRef<HTMLElement>(null);
  const hidden = hidesNav(pathname);

  // The site map opens on hover (tap or Enter without a mouse). Opening only
  // counts for the page it happened on, so following a link closes it.
  const menuRef = useRef<HTMLDivElement>(null);
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (next: boolean) => setOpenOn(next ? pathname : null);

  // Tapping elsewhere closes it, since touch has no hover to end.
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpenOn(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  // Publish the nav's real rendered height as a CSS var so pages can size
  // themselves to one viewport minus the nav. When the nav is hidden, that's 0.
  // (The site map is absolutely positioned, so it isn't part of this height.)
  useEffect(() => {
    if (hidden) {
      document.documentElement.style.setProperty("--nav-h", "0px");
      return;
    }
    const el = navRef.current;
    if (!el) return;
    const setVar = () => {
      document.documentElement.style.setProperty(
        "--nav-h",
        `${el.offsetHeight}px`
      );
    };
    setVar();
    const observer = new ResizeObserver(setVar);
    observer.observe(el);
    return () => observer.disconnect();
  }, [hidden]);

  if (hidden) return null;

  return (
    <nav
      ref={navRef}
      className="site-nav fixed left-0 top-0 z-50 w-full border-b border-[var(--foreground)] bg-[var(--background)] font-normal"
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <div className="flex h-[3.7rem] items-center justify-between px-6 md:px-8">
        <div
          ref={menuRef}
          className="relative h-full"
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") setOpen(true);
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") setOpen(false);
          }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
          }}
        >
          <button
            type="button"
            aria-expanded={open}
            aria-controls="site-map"
            onClick={(e) => {
              // A mouse already opened it by hovering; don't toggle it shut.
              const byMouse =
                (e.nativeEvent as PointerEvent).pointerType === "mouse";
              setOpen(byMouse || !open);
            }}
            className="h-full pr-8"
          >
            SiteMap{" "}
            {/* Drawn, not a ↑ character, so it stays centred when it flips. */}
            <svg
              aria-hidden="true"
              width="9"
              height="13"
              viewBox="0 0 9 13"
              fill="none"
              stroke="currentColor"
              className={`ml-0.5 inline-block align-[-0.1em] transition-transform duration-400 ease-in-out motion-reduce:transition-none ${
                open ? "" : "rotate-180"
              }`}
            >
              <path d="M4.5 12.5v-12M1 4l3.5-3.5L8 4" />
            </svg>
          </button>

          {/* The row grows from 0fr to 1fr, which animates to the list's
              natural height. `invisible` + inert keep it out of reach while
              closed. pt-px bridges the nav's border, so the pointer never
              leaves the menu on its way down. */}
          <div
            id="site-map"
            inert={!open}
            className={`absolute -left-1 top-full grid w-[13.3rem] pt-px transition-[grid-template-rows,visibility] duration-400 ease-in-out motion-reduce:transition-none md:-left-2 ${
              open ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"
            }`}
          >
            <ul className="min-h-0 overflow-hidden border-x border-[var(--foreground)] bg-[var(--background)]">
              {PAGES.map((page) => {
                const current = pathname === page.href;
                return (
                  <li key={page.href} className="border-b border-[var(--foreground)]">
                    <Link
                      href={page.href}
                      // ProjectScene.tsx and ScrollReset.tsx handle scroll.
                      scroll={false}
                      aria-current={current ? "page" : undefined}
                      className={`block py-2.5 text-center hover:bg-black/5 ${
                        current ? "font-bold" : ""
                      }`}
                    >
                      {page.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
        <div className="flex gap-5 md:gap-14">
          {LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="hover:opacity-60"
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}
