"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { AmbientVideo } from "../ui/AmbientVideo";
import { ChevronIcon } from "../ui/icons";
import { Media } from "../ui/Media";

export type Slide = { id: string; kind: "video" | "image"; src: string | null; label: string };

type Props = {
  slides: Slide[];
  labels: { region: string; prev: string; next: string; position: string };
  /** Milliseconds each slide stays before the card moves on. */
  interval?: number;
};

/** Default time each slide is shown. */
export const HERO_SLIDE_INTERVAL = 8000;
/** How long auto-advance waits after the visitor swipes or taps the card. */
const TOUCH_PAUSE_MS = 8000;

/**
 * Hero media card slider: one clip/image at a time with a cross-fade, ‹ › controls in a pill
 * (as in the design), and swipe on touch. Only the visible video plays.
 * Auto-advances every `interval` ms with a timer bar along the top. The timer pauses while the card
 * is hovered or focused, after a touch, while off-screen or the tab is hidden, and is off for
 * visitors who prefer reduced motion. Moving by hand restarts the timer for the new slide.
 */
export function HeroMediaSlider({ slides, labels, interval = HERO_SLIDE_INTERVAL }: Props) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [auto, setAuto] = useState(false);
  const regionRef = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
  /** Time left on the current slide, carried across pauses. */
  const timer = useRef({ index: -1, remaining: interval });
  const count = slides.length;
  const many = count > 1;

  const go = (step: 1 | -1) => setIndex((i) => (i + step + count) % count);

  // Advance after the slide's remaining time. A new slide (automatic or by hand) starts a fresh
  // interval; a pause keeps what is left, in step with the frozen timer bar.
  useEffect(() => {
    if (!auto) return;
    if (timer.current.index !== index) timer.current = { index, remaining: interval };
    if (paused) return;
    const started = Date.now();
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % count), timer.current.remaining);
    return () => {
      window.clearTimeout(id);
      timer.current.remaining = Math.max(0, timer.current.remaining - (Date.now() - started));
    };
  }, [auto, paused, index, interval, count]);

  // Pause conditions: hover, focus, recent touch, off-screen, hidden tab.
  useEffect(() => {
    const region = regionRef.current;
    if (!many || !region) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setAuto(true);

    let hovered = false;
    let focused = false;
    let visible = true;
    let touchTimer: number | undefined;
    let touched = false;
    const sync = () => setPaused(hovered || focused || touched || !visible || document.hidden);

    const on = (type: string, fn: () => void) => {
      region.addEventListener(type, fn);
      return () => region.removeEventListener(type, fn);
    };
    const offs = [
      on("mouseenter", () => ((hovered = true), sync())),
      on("mouseleave", () => ((hovered = false), sync())),
      on("focusin", () => ((focused = true), sync())),
      on("focusout", () => ((focused = region.contains(document.activeElement)), sync())),
      on("touchstart", () => {
        touched = true;
        sync();
        window.clearTimeout(touchTimer);
        touchTimer = window.setTimeout(() => ((touched = false), sync()), TOUCH_PAUSE_MS);
      }),
    ];
    const io = new IntersectionObserver(([entry]) => ((visible = entry.isIntersecting), sync()), { threshold: 0.2 });
    io.observe(region);
    document.addEventListener("visibilitychange", sync);

    return () => {
      offs.forEach((off) => off());
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.clearTimeout(touchTimer);
    };
  }, [many]);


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
      ref={regionRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={labels.region}
      className="relative aspect-[436/388] overflow-hidden rounded-2xl bg-navy-900 shadow-2xl ring-4 ring-white sm:rounded-3xl sm:ring-[6px]"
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
            ) : slide.src?.endsWith(".gif") ? (
              // Animated GIF: a plain <img> (next/image would not help). Reduced-motion visitors get
              // the still first frame, <name>-still.webp next to the GIF.
              <picture>
                <source srcSet={slide.src.replace(/\.gif$/, "-still.webp")} media="(prefers-reduced-motion: reduce)" />
                {/* eslint-disable-next-line @next/next/no-img-element -- animated GIF */}
                <img src={slide.src} alt={slide.label} decoding="async" className="absolute inset-0 h-full w-full object-cover" />
              </picture>
            ) : slide.src ? (
              <Image src={slide.src} alt={slide.label} fill sizes="320px" className="object-cover" />
            ) : (
              <Media src={null} alt={slide.label} tone="dark" className={cn("h-full w-full", many && "pb-10")} />
            )}
          </div>
        );
      })}

      {/* Timer bar: fills across the top while the current slide is shown. Keyed by index so it
          restarts from empty on every slide change; pausing freezes it in place. */}
      {auto && (
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-white/15">
          <span
            key={index}
            className="hero-slide-timer block h-full origin-left bg-primary-400 rtl:origin-right"
            style={{ animationDuration: `${interval}ms`, animationPlayState: paused ? "paused" : "running" }}
          />
        </div>
      )}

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
