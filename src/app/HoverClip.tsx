"use client";

import { useEffect, useRef } from "react";

// The clip beside a Selected Works row. It belongs to the nearest link: it
// plays from the start while that link is hovered or focused, and stops after.
// Nothing downloads until the pointer reaches the list. With reduced motion it
// stays on its poster (the .jpg next to the .mp4).
export default function HoverClip({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    const link = video?.closest("a");
    const list = video?.closest("ol");
    if (!video || !link || !list) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const warm = () => {
      video.preload = "auto";
    };
    const start = () => {
      video.currentTime = 0;
      video.play().catch(() => {});
    };
    const stop = () => video.pause();

    list.addEventListener("mouseenter", warm);
    link.addEventListener("mouseenter", start);
    link.addEventListener("focus", start);
    link.addEventListener("mouseleave", stop);
    link.addEventListener("blur", stop);
    return () => {
      list.removeEventListener("mouseenter", warm);
      link.removeEventListener("mouseenter", start);
      link.removeEventListener("focus", start);
      link.removeEventListener("mouseleave", stop);
      link.removeEventListener("blur", stop);
    };
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      poster={src.replace(/\.mp4$/, ".jpg")}
      aria-hidden="true"
      tabIndex={-1}
      muted
      loop
      playsInline
      preload="none"
      className="absolute inset-0 h-full w-full object-cover object-top"
    />
  );
}
