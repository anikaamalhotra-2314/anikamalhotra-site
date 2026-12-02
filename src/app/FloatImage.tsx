"use client";

import Image, { type ImageProps } from "next/image";
import { useFloatIn } from "./useFloatIn";

// next/image that floats into place once it has loaded.
export default function FloatImage({ className = "", alt, ...props }: ImageProps) {
  const { ref, onReady, ...float } = useFloatIn<HTMLImageElement>();
  return (
    <Image
      ref={ref}
      alt={alt}
      className={`float-in ${className}`}
      onLoad={onReady}
      onError={onReady}
      {...float}
      {...props}
    />
  );
}
