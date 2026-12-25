"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

type Props = {
  src: string;
  /** Describes what the clip shows (announced to screen readers). */
  label: string;
  /** Set false to pause (e.g. when its slide is not showing). */
  playing?: boolean;
  className?: string;
};

/**
 * Short silent looping clip used as decoration-with-meaning (e.g. the hero card).
 * Autoplays muted while `playing`; for visitors who prefer reduced motion it stays paused on the first frame.
 */
export function AmbientVideo({ src, label, playing = true, className }: Props) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      if (!playing || media.matches) video.pause();
      else video.play().catch(() => {});
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [playing]);

  return (
    <video
      ref={ref}
      src={src}
      muted
      loop
      playsInline
      preload="metadata"
      aria-label={label}
      className={cn("h-full w-full object-cover", className)}
    />
  );
}
