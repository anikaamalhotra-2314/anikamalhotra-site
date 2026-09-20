"use client";

import { ViewTransition } from "react";
import { usePathname } from "next/navigation";
import { hidesNav } from "./routeChrome";

// Keyed by pathname so each route change gets its own transition, matching
// the pattern React's docs use for same-route content swaps (crossfading by
// `key`), applied here to whole-page navigations instead.
//
// The inner div's opaque background is load-bearing, not decoration: the
// page-wipe CSS (globals.css, targeting ::view-transition-old/new(page))
// only ever sees whatever this element itself paints — backgrounds from
// ancestors outside the ViewTransition boundary aren't part of what gets
// snapshotted. Without a background painted in here, the snapshot has
// transparent pixels wherever the page doesn't paint (margins, gaps),
// letting the other page show through the still-unwiped portion mid-wipe.
//
// Nav clearance (padding-top by --nav-h) lives on THIS div — inside the
// ViewTransition boundary — rather than on an ancestor (NavSpacer used to
// do it). This element's own position has to stay identical between the
// outgoing and incoming route for the wipe to look like a wipe: padding on
// an ancestor would leave this element itself sitting lower when Nav is
// visible and higher when a project page hides it (see routeChrome.ts),
// which the browser either slides or — since the group's own animation is
// disabled below to stop exactly that slide — snaps to instantly, reading
// as the outgoing page jumping before the wipe even starts. Keeping the
// padding in here instead means only the blank space at this element's own
// top differs between routes, baked into each one's own captured pixels —
// nothing about the element's position changes, so there's nothing to snap.
export default function PageTransition({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const hidden = hidesNav(pathname ?? "");

  return (
    <ViewTransition name="page" key={pathname}>
      <div
        className="bg-[var(--background)]"
        style={hidden ? undefined : { paddingTop: "var(--nav-h, 4.75rem)" }}
      >
        {children}
      </div>
    </ViewTransition>
  );
}
