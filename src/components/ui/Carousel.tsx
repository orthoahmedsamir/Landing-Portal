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
  /**
   * Auto-advance every this many milliseconds, wrapping to the first slide at the end. Pauses while
   * hovered or focused, for a while after a touch, while off-screen or the tab is hidden, and is off
   * for visitors who prefer reduced motion.
   */
  autoPlay?: number;
  /**
   * With autoPlay: go page by page instead. Pause, highlight each slide in view for `autoPlay` ms
   * (data-active on its <li>, styled by the card-open variant), pause, then scroll a whole page.
   * The highlight is cleared while the visitor is interacting, so their own hover/focus wins.
   */
  highlight?: boolean;
  className?: string;
  children: React.ReactNode;
};

/** How long auto-play waits after the visitor touches the carousel. */
const TOUCH_PAUSE_MS = 8000;
/** Highlight mode: rest before the first highlight on a page and before scrolling to the next. */
const PAGE_PAUSE_MS = 2000;
/** Highlight mode: time allowed for the smooth page scroll to finish. */
const SCROLL_SETTLE_MS = 800;

/**
 * Minimal carousel (PRD FR-6): native horizontal scrolling with snap points, so touch swipe,
 * trackpads and keyboard scrolling work for free, plus prev/next buttons.
 * Works in RTL: "next" always moves toward the inline end.
 */
export function Carousel({
  label,
  prevLabel,
  nextLabel,
  itemClassName,
  tone = "light",
  autoPlay,
  highlight = false,
  className,
  children,
}: Props) {
  const regionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(true);
  /** Highlighted slide (highlight mode), or null when none is shown. */
  const [active, setActive] = useState<number | null>(null);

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

  // The interval below reads the latest go() through a ref instead of restarting on every render.
  const goRef = useRef(go);
  goRef.current = go;

  useEffect(() => {
    const region = regionRef.current;
    const el = trackRef.current;
    if (!autoPlay || !region || !el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let hovered = false;
    let focused = false;
    let visible = false;
    let touchedAt = 0;

    const interacting = () => hovered || focused || Date.now() - touchedAt < TOUCH_PAUSE_MS;

    const ready = () => visible && !document.hidden && !interacting();

    // Plain mode: scroll one slide every `autoPlay` ms.
    const tick = () => {
      if (!ready()) return;
      if (el.scrollWidth <= el.clientWidth + 8) return; // everything fits — nothing to scroll
      const atEndNow = Math.abs(el.scrollLeft) + el.clientWidth >= el.scrollWidth - 8;
      if (atEndNow) el.scrollTo({ left: 0, behavior: "smooth" });
      else goRef.current(1);
    };
    const timer = highlight ? undefined : window.setInterval(tick, autoPlay);

    // Highlight mode, page by page: pause → highlight each visible slide in turn → pause → scroll
    // to the next page → repeat (wrapping to the first page). Interaction restarts it from the
    // first slide in view once the visitor leaves.
    let cancelled = false;
    const timeouts = new Set<number>();
    const sleep = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = window.setTimeout(() => (timeouts.delete(id), resolve()), ms);
        timeouts.add(id);
      });
    const metrics = () => {
      const first = el.firstElementChild as HTMLElement | null;
      const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
      const distance = (first ? first.getBoundingClientRect().width : el.clientWidth) + gap;
      return { distance, perPage: Math.max(1, Math.round((el.clientWidth + gap) / distance)) };
    };
    const scrollToSlide = (i: number) => {
      const target = Math.min(i * metrics().distance, el.scrollWidth - el.clientWidth);
      const rtl = getComputedStyle(el).direction === "rtl";
      el.scrollTo({ left: rtl ? -target : target, behavior: "smooth" });
    };

    const runPages = async () => {
      let pageStart: number | null = null; // null = work it out from the scroll position
      while (!cancelled) {
        if (!ready()) {
          pageStart = null;
          await sleep(300);
          continue;
        }
        const { distance, perPage } = metrics();
        const count = el.children.length;
        const start: number = pageStart ?? Math.round(Math.abs(el.scrollLeft) / distance);
        pageStart = start;

        await sleep(PAGE_PAUSE_MS);
        if (cancelled) return;
        if (!ready()) continue;

        let interrupted = false;
        for (let i = start; i < Math.min(start + perPage, count); i++) {
          setActive(i);
          await sleep(autoPlay);
          if (cancelled) return;
          if (!ready()) {
            interrupted = true;
            break;
          }
        }
        setActive(null);
        if (interrupted) continue;

        await sleep(PAGE_PAUSE_MS);
        if (cancelled) return;
        if (!ready()) continue;

        const next = start + perPage >= count ? 0 : start + perPage;
        pageStart = next;
        scrollToSlide(next);
        await sleep(SCROLL_SETTLE_MS);
      }
    };
    if (highlight) runPages();

    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), { threshold: 0.1 });
    io.observe(region);

    const on = (type: string, fn: () => void) => {
      region.addEventListener(type, fn);
      return () => region.removeEventListener(type, fn);
    };
    // While the visitor interacts, drop the auto highlight so only their own hover/focus shows.
    const pause = () => highlight && setActive(null);
    const offs = [
      on("mouseenter", () => ((hovered = true), pause())),
      on("mouseleave", () => (hovered = false)),
      on("focusin", () => ((focused = true), pause())),
      on("focusout", () => (focused = region.contains(document.activeElement))),
      on("touchstart", () => ((touchedAt = Date.now()), pause())),
    ];

    return () => {
      cancelled = true;
      timeouts.forEach((id) => window.clearTimeout(id));
      window.clearInterval(timer);
      io.disconnect();
      offs.forEach((off) => off());
      setActive(null);
    };
  }, [autoPlay, highlight]);

  const scrollable = !(atStart && atEnd);
  // Figma: both arrows are solid teal circles; the unavailable direction is dimmed.
  const button = (_active: boolean) =>
    cn(
      "btn-icon-fx flex h-10 w-10 cursor-pointer items-center justify-center rounded-full shadow-[var(--shadow-button)] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none",
      // On dark or teal bands the arrows turn white so they don't blend into the background.
      tone === "dark"
        ? "bg-white text-primary-600 hover:bg-primary-50 disabled:bg-white/30"
        : "bg-primary-500 text-white hover:bg-primary-400",
    );

  return (
    <div ref={regionRef} role="region" aria-roledescription="carousel" aria-label={label} className={className}>
      <ul
        ref={trackRef}
        className="-mx-1 flex snap-x snap-mandatory scroll-px-1 gap-6 overflow-x-auto px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {Children.map(children, (child, i) => (
          <li
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${Children.count(children)}`}
            data-active={active === i ? "" : undefined}
            className={cn("shrink-0 snap-start", itemClassName)}
          >
            {child}
          </li>
        ))}
      </ul>
      {scrollable && (
        <div className="mt-6 flex justify-center gap-3">
          <button type="button" onClick={() => go(-1)} disabled={atStart} aria-label={prevLabel} className={cn(button(false), "btn-icon-fx--back")}>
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
