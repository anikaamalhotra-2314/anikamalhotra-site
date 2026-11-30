"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";

type Item = {
  id: string;
  icon: string;
  title: string;
  date: string;
  summary: string;
  tools: string[];
};

// Each project's card: a tint (two ends of a gradient, see-through so cards
// show through each other), and extra zoom for artwork that fills only part of
// its file.
type Card = { from: string; to: string; zoom?: number };

const CARDS: Record<string, Card> = {
  "listening-hours": { from: "rgb(203 205 232 / 0.8)", to: "rgb(232 222 240 / 0.7)" },
  "mongodb-docs": { from: "rgb(190 214 176 / 0.8)", to: "rgb(224 234 208 / 0.7)" },
  vino: { from: "rgb(216 178 184 / 0.8)", to: "rgb(238 218 216 / 0.7)" },
  "personal-website": { from: "rgb(246 200 184 / 0.8)", to: "rgb(250 228 214 / 0.7)", zoom: 1.7 },
  "omakase-nyc": { from: "rgb(184 208 220 / 0.8)", to: "rgb(218 230 234 / 0.7)" },
  "tw-internship": { from: "rgb(206 208 204 / 0.8)", to: "rgb(228 230 224 / 0.7)" },
  ncr: { from: "rgb(208 206 174 / 0.8)", to: "rgb(230 228 206 / 0.7)" },
};

// How many times the whole set repeats along the line.
const REPEAT = 3;
// How much of the height above the details bar the line climbs.
const RISE = 0.8;
// Space kept clear along the bottom for the details bar, in px.
const BAR = 104;
// Clear space either side of the card under the pointer, in card widths.
const GAP = 0.12;
// How long that card stays singled out after the pointer leaves, so crossing
// the gap to the next one doesn't close the line up in between.
const LINGER_MS = 180;
// How fast the line drifts, in loops per second, and how much of that is left
// while a card is singled out (so it stays under the pointer to be clicked).
const SPEED = 0.008;
const HELD_SPEED = 0.3;
// Most an icon tips, in degrees, with the pointer at its edge.
const MAX_TILT = 28;

const HOME = "/";
const PROJECTS = "/WORK";

const wrap = (v: number) => v - Math.round(v); // into [-0.5, 0.5]

// Tip the icon in 3D toward wherever the pointer is on it.
function tilt(e: MouseEvent<HTMLAnchorElement>) {
  const box = e.currentTarget.getBoundingClientRect();
  const x = (e.clientX - box.left) / box.width - 0.5;
  const y = (e.clientY - box.top) / box.height - 0.5;
  e.currentTarget.style.setProperty("--ry", `${x * 2 * MAX_TILT}deg`);
  e.currentTarget.style.setProperty("--rx", `${-y * 2 * MAX_TILT}deg`);
}

function untilt(e: MouseEvent<HTMLAnchorElement>) {
  e.currentTarget.style.removeProperty("--rx");
  e.currentTarget.style.removeProperty("--ry");
}

// An endless, slowly drifting diagonal line of project cards, with HOME's
// content (children) over it. At the top of the scroll the line is
// blurred behind that content; scrolling through the spacer fades the content
// and brings the line into focus, which is the Projects page. --reveal on the
// section runs 0 (HOME) to 1 (Projects) and drives the CSS in globals.css.
export default function ProjectScene({
  items,
  children,
}: {
  items: Item[];
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);
  const [initialReveal] = useState(pathname === PROJECTS ? 1 : 0);
  // Whether we're at the Projects end: all icons live, HOME's content inert.
  const [revealed, setRevealed] = useState(pathname === PROJECTS);
  const [active, setActive] = useState<number | null>(null); // which card
  const activeRef = useRef<number | null>(null); // same, for the animation loop
  const lingerRef = useRef<number | undefined>(undefined);
  const count = items.length * REPEAT;

  // Shared between the scroll handler and the animation loop.
  const revealRef = useRef(initialReveal);

  // The path this scroll position stands for, and, while a link click is
  // scrolling us somewhere, where to (so passing through doesn't re-navigate).
  const pathRef = useRef<string | null>(null);
  const targetRef = useRef<number | null>(null);

  const single = (i: number) => {
    window.clearTimeout(lingerRef.current);
    activeRef.current = i;
    setActive(i);
  };
  const release = () => {
    window.clearTimeout(lingerRef.current);
    lingerRef.current = window.setTimeout(() => {
      activeRef.current = null;
      setActive(null);
    }, LINGER_MS);
  };
  useEffect(() => () => window.clearTimeout(lingerRef.current), []);

  // Scroll: reveal progress, and keeping the URL in step.
  useEffect(() => {
    const section = sectionRef.current;
    const overlay = overlayRef.current;
    const spacer = spacerRef.current;
    if (!section || !overlay || !spacer) return;

    const update = () => {
      // On short screens HOME's content is taller than the viewport: scroll
      // through that first, then start revealing.
      const content = section.offsetHeight - spacer.offsetHeight;
      const viewport =
        window.innerHeight - section.getBoundingClientRect().top - window.scrollY;
      const overflow = Math.max(0, content - viewport);
      overlay.style.setProperty("--overflow", `${overflow}px`);

      const p = Math.min(
        Math.max((window.scrollY - overflow) / spacer.offsetHeight, 0),
        1
      );
      revealRef.current = p;
      section.style.setProperty("--reveal", p.toFixed(3));
      setRevealed(p > 0.5);

      if (targetRef.current !== null) {
        if (Math.abs(p - targetRef.current) > 0.01) return;
        targetRef.current = null;
      }
      const path = p >= 0.99 ? PROJECTS : p <= 0.01 ? HOME : null;
      if (path && pathRef.current !== null && path !== pathRef.current) {
        pathRef.current = path;
        router.replace(path, { scroll: false });
      }
    };
    const cancelGlide = () => {
      targetRef.current = null;
    };

    const frame = requestAnimationFrame(update);
    const observer = new ResizeObserver(update);
    observer.observe(overlay);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("wheel", cancelGlide, { passive: true });
    window.addEventListener("touchmove", cancelGlide, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("wheel", cancelGlide);
      window.removeEventListener("touchmove", cancelGlide);
    };
  }, [router]);

  // Arriving by URL or link: go to that end of the scroll. Jump on first load,
  // glide between the two. (ScrollReset.tsx leaves these routes alone.)
  useEffect(() => {
    if (pathRef.current === pathname) return;
    const first = pathRef.current === null;
    pathRef.current = pathname;
    const toProjects = pathname === PROJECTS;
    targetRef.current = toProjects ? 1 : 0;
    const instant =
      first || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: toProjects ? document.documentElement.scrollHeight : 0,
      behavior: instant ? "instant" : "smooth",
    });
  }, [pathname]);

  // The line itself: move along it, then place every card for this frame.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const cards = Array.from(stage.querySelectorAll<HTMLElement>(".card-slot"));
    let width = 0;
    let height = 0;
    let cardW = 0;
    let cardH = 0;
    const measure = () => {
      width = stage.clientWidth;
      height = stage.clientHeight;
      cardW = cards[0]?.offsetWidth ?? 0;
      cardH = cards[0]?.offsetHeight ?? 0;
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);

    // Per card: where it was on the line, and how far it's pushed aside (px).
    const lastT = cards.map(() => 0);
    const push = cards.map(() => 0);

    let position = 0; // along the line, in loops
    let velocity = 0;
    let goal: number | null = null; // gliding to a focused card

    const onFocus = (e: FocusEvent) => {
      const link = e.target as HTMLElement;
      if (!link.matches(":focus-visible") || revealRef.current < 0.5) return;
      const i = cards.findIndex((card) => card.contains(link));
      if (i >= 0) goal = position + wrap(i / cards.length - position);
    };
    const onBlur = () => {
      goal = null;
    };

    let last = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const reveal = revealRef.current;

      const holding = activeRef.current !== null;
      const target =
        still || goal !== null ? 0 : SPEED * (holding ? HELD_SPEED : 1);
      const settle = 1 - Math.exp(-dt * 4);
      velocity += (target - velocity) * settle;
      position += velocity * dt;
      if (goal !== null) position += (goal - position) * settle;

      // Long enough that cards wrap round off-screen at both ends.
      const run = width + cardW * 1.6;
      const usable = height - BAR * reveal;
      const rise = usable * RISE;
      // Part the line around the singled-out card, enough to clear it.
      const single = activeRef.current;
      const singleT = single === null ? 0 : wrap(single / cards.length - position);
      const clear = Math.max(cardW * (1 + GAP) - run / cards.length, 0);
      const part = 1 - Math.exp(-dt * 9);
      cards.forEach((card, i) => {
        const t = wrap(i / cards.length - position);
        const aside =
          single === null || single === i ? 0 : Math.sign(t - singleT) * clear;
        // A card that just wrapped round is off-screen: no easing across.
        if (Math.abs(t - lastT[i]) > 0.5) push[i] = aside;
        else push[i] += (aside - push[i]) * part;
        lastT[i] = t;
        const x = width / 2 + t * run - cardW / 2 + push[i];
        const y =
          usable / 2 - t * rise - cardH / 2 - push[i] * (rise / run);
        card.style.transform = `translate(${x}px, ${y}px)`;
        card.style.zIndex = String(Math.round((0.5 - t) * 1000));
        card.style.visibility = "visible";
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    stage.addEventListener("focusin", onFocus);
    stage.addEventListener("focusout", onBlur);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      stage.removeEventListener("focusin", onFocus);
      stage.removeEventListener("focusout", onBlur);
    };
  }, [count]);

  const shown = active === null ? null : items[active % items.length];

  const renderCard = (_: unknown, i: number) => {
    const number = i % items.length;
    const item = items[number];
    const card = CARDS[item.id];
    // The first run of the set is the real one; the rest are for looks.
    const repeat = i >= items.length;
    return (
      <li
        key={i}
        aria-hidden={repeat || undefined}
        className="card-slot absolute left-0 top-0"
        style={
          {
            "--from": card?.from,
            "--to": card?.to,
            "--zoom": card?.zoom ?? 1,
          } as CSSProperties
        }
      >
        <Link
          href={`/WORK/${item.id}`}
          // scroll={false}: ScrollReset.tsx handles scroll.
          scroll={false}
          prefetch={repeat ? false : undefined}
          tabIndex={repeat ? -1 : undefined}
          aria-label={item.title}
          draggable={false}
          onMouseEnter={() => single(i)}
          onMouseMove={tilt}
          onMouseLeave={(e) => {
            release();
            untilt(e);
          }}
          onFocus={() => single(i)}
          onBlur={release}
          className="card-link block h-full focus:outline-none"
        >
          <span className="card-face flex h-full items-center justify-center">
            <Image
              src={item.icon}
              alt=""
              width={400}
              height={400}
              draggable={false}
              className="pointer-events-none h-[72%] w-[78%] object-contain"
            />
          </span>
        </Link>
      </li>
    );
  };

  return (
    <section
      ref={sectionRef}
      className="relative"
      style={{ "--reveal": initialReveal } as CSSProperties}
    >
      <div
        ref={stageRef}
        className="card-stage fixed inset-x-0 bottom-0 top-[var(--nav-h,3.75rem)] z-0 overflow-hidden"
      >
        <ol inert={!revealed} className="card-line absolute inset-0">
          {Array.from({ length: count }, renderCard)}
        </ol>
        {/* Details of the card under the pointer. Repeats what its link and
            page already say, so it's hidden from screen readers. */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 min-h-[6.5rem] border-t border-[var(--foreground)] bg-[var(--background)] px-6 py-4 text-sm leading-snug transition-[opacity,translate] duration-300 ease-out motion-reduce:transition-none md:px-8 ${
            shown ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
          }`}
        >
          {shown && (
            <div className="grid gap-x-8 gap-y-1 md:grid-cols-[1.2fr_1fr_2fr_2fr]">
              <p>{shown.title}</p>
              <p>{shown.date}</p>
              <p>{shown.summary}</p>
              <ul className="flex flex-wrap content-start gap-1.5">
                {shown.tools.map((tool) => (
                  <li
                    key={tool}
                    className="rounded bg-black/5 px-2 py-0.5 text-xs uppercase tracking-normal text-black/70"
                  >
                    {tool}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <div
        ref={overlayRef}
        inert={revealed}
        className="scene-overlay pointer-events-none sticky z-10 flex min-h-[calc(100svh-var(--nav-h,3.75rem))] flex-col justify-between overflow-hidden px-6 pb-8 md:px-8 md:pb-10"
      >
        {children}
      </div>
      <div ref={spacerRef} aria-hidden="true" className="h-[80svh]" />
    </section>
  );
}
