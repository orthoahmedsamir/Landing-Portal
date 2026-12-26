"use client";

import { Children, useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { ChevronIcon } from "./icons";

type Props = {
  /** Accessible name of the carousel region. */
  label: string;
  prevLabel: string;
  nextLabel: string;
  /** Width of each slide, e.g. "w-[85%] sm:w-[48%] lg:w-[calc((100%-3rem)/3)]". */
  itemClassName: string;
  tone?: "light" | "dark";
  className?: string;
  children: React.ReactNode;
};

/**
 * Minimal carousel (PRD FR-6): native horizontal scrolling with snap points, so touch swipe,
 * trackpads and keyboard scrolling work for free, plus prev/next buttons.
 * Works in RTL: "next" always moves toward the inline end.
 */
export function Carousel({ label, prevLabel, nextLabel, itemClassName, tone = "light", className, children }: Props) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(true);

  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    // scrollLeft is 0 at the start and goes negative in RTL, positive in LTR.
    const offset = Math.abs(el.scrollLeft);
    setAtStart(offset < 8);
    setAtEnd(offset + el.clientWidth >= el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [update]);

  const go = (step: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const first = el.firstElementChild as HTMLElement | null;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    // Exact (fractional) card width — offsetWidth rounds, which drifts by a pixel per card.
    const distance = (first ? first.getBoundingClientRect().width : el.clientWidth) + gap;
    const rtl = getComputedStyle(el).direction === "rtl";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Scroll to an exact slide position (not a relative scrollBy), so snapping can't cut it short.
    const max = el.scrollWidth - el.clientWidth;
    const current = Math.round(Math.abs(el.scrollLeft) / distance);
    const target = Math.min(Math.max((current + step) * distance, 0), max);
    el.scrollTo({ left: rtl ? -target : target, behavior: reduce ? "auto" : "smooth" });
  };

  const scrollable = !(atStart && atEnd);
  // Figma: both arrows are solid teal circles; the unavailable direction is dimmed.
  const button = (_active: boolean) =>
    cn(
      "flex h-10 w-10 items-center justify-center rounded-full bg-primary-500 text-white shadow-[var(--shadow-button)] transition-colors hover:bg-primary-400 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none",
      tone === "dark" && "disabled:bg-white/15",
    );

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label} className={className}>
      <ul
        ref={trackRef}
        className="-mx-1 flex snap-x snap-mandatory scroll-px-1 gap-6 overflow-x-auto px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {Children.map(children, (child, i) => (
          <li
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${Children.count(children)}`}
            className={cn("shrink-0 snap-start", itemClassName)}
          >
            {child}
          </li>
        ))}
      </ul>
      {scrollable && (
        <div className="mt-6 flex justify-center gap-3">
          <button type="button" onClick={() => go(-1)} disabled={atStart} aria-label={prevLabel} className={button(false)}>
            <ChevronIcon className="h-5 w-5 -scale-x-100 rtl:scale-x-100" />
          </button>
          <button type="button" onClick={() => go(1)} disabled={atEnd} aria-label={nextLabel} className={button(true)}>
            <ChevronIcon className="h-5 w-5 rtl:-scale-x-100" />
          </button>
        </div>
      )}
    </div>
  );
}
