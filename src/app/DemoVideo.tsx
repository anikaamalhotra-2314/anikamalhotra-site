"use client";

import { useEffect, useRef, useState } from "react";
import { useGalleryOpen } from "./GalleryContext";
import { useFloatIn } from "./useFloatIn";

// A muted, looping product demo. It plays only while it's on screen (so a page
// of them doesn't decode all at once, or download before it's needed), and
// opens in the shared lightbox like a screenshot. The poster is the .jpg next
// to the .mp4. With reduced motion it stays on the poster until played.
export default function DemoVideo({
  src,
  alt,
  aspect = "16 / 9",
}: {
  src: string;
  alt: string;
  aspect?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const openFrom = useGalleryOpen();
  const { ref: frame, onReady, ...float } = useFloatIn<HTMLSpanElement>();
  const poster = src.replace(/\.mp4$/, ".jpg");
  const [playing, setPlaying] = useState(false);
  // Set once someone uses the pause button: from then on scrolling won't
  // restart the video behind their back.
  const paused = useRef(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      paused.current = true;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) video.pause();
        // Browsers can refuse autoplay (e.g. low power mode); the poster stays.
        else if (!paused.current) video.play().catch(() => {});
      },
      { threshold: 0.25 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  // <video> has no event for its poster, so load it here too (same cached file)
  // to know when there's a picture to show.
  useEffect(() => {
    const image = new Image();
    image.onload = image.onerror = onReady;
    image.src = poster;
  }, [poster, onReady]);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    paused.current = !video.paused;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  return (
    <span
      ref={frame}
      {...float}
      className="float-in group relative block w-full overflow-hidden rounded-lg"
      style={{ aspectRatio: aspect }}
    >
      <video
        ref={ref}
        src={src}
        poster={poster}
        aria-label={alt}
        muted
        loop
        playsInline
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        data-lightbox-src={src}
        data-lightbox-alt={alt}
        onClick={(e) => openFrom(e.currentTarget)}
        className="h-full w-full cursor-zoom-in object-cover"
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? `Pause: ${alt}` : `Play: ${alt}`}
        className="absolute bottom-2 right-2 cursor-pointer rounded-full bg-black/60 px-3 py-1 text-xs text-white opacity-0 backdrop-blur-sm transition-opacity duration-200 focus-visible:opacity-100 group-hover:opacity-100"
      >
        {playing ? "pause" : "play"}
      </button>
    </span>
  );
}
