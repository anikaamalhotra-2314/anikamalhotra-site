"use client";

import { usePathname } from "next/navigation";
import { hidesNav } from "./routeChrome";

// flex-1 lets short pages fill the viewport; taller pages just grow past it
// normally. The padding clears Nav, which is fixed (see Nav.tsx) and so out of flow —
// except on routes where Nav hides itself.
export default function NavSpacer({ children }: { children: React.ReactNode }) {
  const hidden = hidesNav(usePathname() ?? "");

  return (
    <div
      className="flex-1"
      style={hidden ? undefined : { paddingTop: "var(--nav-h, 3.75rem)" }}
    >
      {children}
    </div>
  );
}
