import { useCallback, useEffect, useRef, useState } from "react";

// Holds a picture back until it has loaded AND is on screen, then lets it float
// into place (.float-in in globals.css), so nothing pops in half-drawn. Put
// `ref` and `data-float` on the element that should move, and call `onReady`
// once the picture has loaded. A failed load counts too, so its alt text shows.
export function useFloatIn<T extends Element>() {
  const ref = useRef<T>(null);
  const [ready, setReady] = useState(false);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setSeen(true);
      observer.disconnect();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const onReady = useCallback(() => setReady(true), []);
  return { ref, onReady, "data-float": ready && seen ? "in" : undefined };
}
