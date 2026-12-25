"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { AmbientVideo } from "../ui/AmbientVideo";
import { ChevronIcon } from "../ui/icons";
import { Media } from "../ui/Media";

export type Slide = { id: string; kind: "video" | "image"; src: string | null; label: string };

type Props = {
  slides: Slide[];
  labels: { region: string; prev: string; next: string; position: string };
};

/**
 * Hero media card slider: one clip/image at a time with a cross-fade, ‹ › controls in a pill
 * (as in the design), and swipe on touch. Only the visible video plays. Never auto-advances.
 */
export function HeroMediaSlider({ slides, labels }: Props) {
  const [index, setIndex] = useState(0);
  const touchX = useRef<number | null>(null);
  const count = slides.length;
  const many = count > 1;

  const go = (step: 1 | -1) => setIndex((i) => (i + step + count) % count);

  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) < 40) return;
    // Swiping toward the inline start reveals the next slide (left in LTR, right in RTL).
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    go((dx < 0) !== rtl ? 1 : -1);
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={labels.region}
      className="relative aspect-[1280/672] overflow-hidden rounded-2xl bg-navy-900 shadow-2xl ring-4 ring-white sm:rounded-3xl sm:ring-[6px]"
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={onTouchEnd}
    >
      {slides.map((slide, i) => {
        const active = i === index;
        return (
          <div
            key={slide.id}
            role="group"
            aria-roledescription="slide"
            aria-label={labels.position.replace("{current}", String(i + 1)).replace("{total}", String(count))}
            aria-hidden={!active}
            inert={!active}
            className={cn(
              "absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none",
              active ? "opacity-100" : "opacity-0",
            )}
          >
            {slide.kind === "video" && slide.src ? (
              <AmbientVideo src={slide.src} label={slide.label} playing={active} />
            ) : slide.src ? (
              <Image src={slide.src} alt={slide.label} fill sizes="320px" className="object-cover" />
            ) : (
              <Media src={null} alt={slide.label} tone="dark" className={cn("h-full w-full", many && "pb-10")} />
            )}
          </div>
        );
      })}

      {many && (
        <div className="absolute inset-x-0 bottom-2 flex justify-center sm:bottom-3">
          <div className="flex items-center gap-1 rounded-full bg-navy-900/45 p-1 backdrop-blur-md ring-1 ring-inset ring-white/15">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label={labels.prev}
              className="flex h-7 w-7 items-center justify-center rounded-full text-white transition-colors hover:bg-white/20 sm:h-8 sm:w-8"
            >
              <ChevronIcon className="h-4 w-4 -scale-x-100 rtl:scale-x-100" />
            </button>
            <span aria-hidden="true" className="min-w-8 text-center text-[11px] font-semibold tabular-nums text-white/80" dir="ltr">
              {index + 1}/{count}
            </span>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label={labels.next}
              className="flex h-7 w-7 items-center justify-center rounded-full text-white transition-colors hover:bg-white/20 sm:h-8 sm:w-8"
            >
              <ChevronIcon className="h-4 w-4 rtl:-scale-x-100" />
            </button>
          </div>
        </div>
      )}

      {/* Announce slide changes to screen readers */}
      <p aria-live="polite" className="sr-only">
        {many ? `${labels.position.replace("{current}", String(index + 1)).replace("{total}", String(count))}: ${slides[index].label}` : ""}
      </p>
    </div>
  );
}
