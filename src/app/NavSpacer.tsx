// flex-1 lets short pages' content still push Footer to the bottom of the
// viewport; pages taller than the viewport just grow past it normally.
//
// Nav clearance itself (compensating for Nav being fixed rather than
// sticky — see Nav.tsx) is NOT applied here. It used to be: this component
// padding-top'd its child by --nav-h. But that child is PageTransition's
// <ViewTransition name="page">, and padding on an ANCESTOR of a named
// ViewTransition element changes that element's captured position (not just
// its content) between the old route (Nav visible) and the new one (Nav
// hidden on /WORK/[slug] — see routeChrome.ts). The browser then either
// animates the named element sliding to its new position, or — since
// globals.css disables that group's own animation to stop exactly that
// slide — snaps it there instantly, which read as the whole outgoing page
// visibly jumping up (revealing lower content, like a hard scroll) right as
// you click a project, before the wipe transition even started covering it.
//
// Moving the padding inside the transitioning element (PageTransition.tsx)
// keeps that element's own position constant across every route; only the
// blank space at its own top, baked into each route's captured pixels,
// differs. Nothing to snap or slide, so nothing jumps.
export default function NavSpacer({ children }: { children: React.ReactNode }) {
  return <div className="flex-1">{children}</div>;
}
