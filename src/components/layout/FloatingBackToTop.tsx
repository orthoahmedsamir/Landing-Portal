"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { BackToTop } from "../ui/BackToTop";

/** Scroll distance before the button shows up. */
const SHOW_AFTER_PX = 400;

/**
 * Floating back-to-top button in the bottom inline-start corner (WhatsApp / call sit in the other one).
 * It appears once the visitor has scrolled down, and "docks" into the footer: as soon as the footer's
 * own back-to-top button (marked data-back-to-top-slot) reaches it, this one fades out and the footer's
 * takes over. On desktop both sit exactly 1rem from the bottom and side at the end of the page (the
 * footer's corner cut-out), so the hand-off there is seamless.
 */
export function FloatingBackToTop() {
  const t = useTranslations("footer");
  const ref = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [docked, setDocked] = useState(false);

  useEffect(() => {
    // The footer has one slot for mobile and one for desktop; use the one that is shown.
    const slots = [...document.querySelectorAll<HTMLElement>("[data-back-to-top-slot] button")];
    // Cheap (two rects), so it runs straight on scroll; React skips renders when nothing changed.
    const update = () => {
      setScrolled(window.scrollY > SHOW_AFTER_PX);
      const me = ref.current?.getBoundingClientRect();
      const slot = slots.find((el) => el.offsetParent !== null);
      setDocked(!!me && !!slot && slot.getBoundingClientRect().top <= me.top + 1);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const shown = scrolled && !docked;

  return (
    <div
      ref={ref}
      aria-hidden={!shown}
      inert={!shown}
      className={cn(
        "fixed bottom-5 start-4 z-40 transition-[opacity,translate,scale] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none sm:bottom-4 sm:start-4",
        shown ? "opacity-100" : "pointer-events-none opacity-0",
        // Pops in with a little spring when it appears.
        scrolled ? "scale-100" : "scale-50",
        // Sliding away only when scrolling back to the top; at the dock it just fades (it is in place).
        !scrolled && "translate-y-4",
      )}
    >
      <BackToTop label={t("backToTop")} />
    </div>
  );
}
