"use client";

import { useEffect } from "react";

/** Elements already this far up the viewport when the page hydrates are left alone (no hide-then-show flash). */
const ON_SCREEN = 0.92;
/** Delay between items that come into view together (cards in a row). */
const STAGGER_MS = 90;
const MAX_STAGGER_STEPS = 6;

/**
 * Scroll-reveal for the page it is rendered on. Animates, as they scroll into view:
 * - every `[data-reveal]` element (value picks the motion: "up" (default), "start", "end", "zoom");
 * - each child of a `[data-reveal-stagger]` element, staggered with the others entering at the same time.
 *
 * Content is visible without JS or with reduced motion: the hidden state is only applied here, just before
 * an element is observed, and is removed once its transition finishes so hover transforms keep working.
 */
export function ScrollReveal() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const targets: HTMLElement[] = [...document.querySelectorAll<HTMLElement>("main [data-reveal]")];
    document.querySelectorAll<HTMLElement>("main [data-reveal-stagger]").forEach((group) => {
      for (const child of group.children) {
        if (child instanceof HTMLElement) {
          child.dataset.reveal ??= group.dataset.revealStagger || "up";
          targets.push(child);
        }
      }
    });

    const cleanup = (el: HTMLElement) => {
      el.classList.remove("reveal", "is-revealed");
      el.style.removeProperty("--reveal-delay");
    };

    const io = new IntersectionObserver(
      (entries) => {
        const entering = entries
          .filter((e) => e.isIntersecting)
          .map((e) => e.target as HTMLElement)
          .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
        entering.forEach((el, i) => {
          io.unobserve(el);
          el.style.setProperty("--reveal-delay", `${Math.min(i, MAX_STAGGER_STEPS) * STAGGER_MS}ms`);
          el.addEventListener(
            "transitionend",
            function done(ev) {
              if (ev.target !== el || ev.propertyName !== "opacity") return;
              el.removeEventListener("transitionend", done);
              cleanup(el);
            },
          );
          el.classList.add("is-revealed");
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0 },
    );

    const limit = window.innerHeight * ON_SCREEN;
    for (const el of targets) {
      if (el.getBoundingClientRect().top < limit) continue;
      el.classList.add("reveal");
      io.observe(el);
    }

    return () => {
      io.disconnect();
      targets.forEach(cleanup);
    };
  }, []);

  return null;
}
