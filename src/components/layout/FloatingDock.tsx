"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

/**
 * Bottom corner holder for the floating WhatsApp / call buttons.
 * When the footer scrolls into view it lifts the buttons so they never cover the footer's own
 * corner buttons ("تواصل معنا" / social pill).
 */
export function FloatingDock({ children }: { children: React.ReactNode }) {
  const [lifted, setLifted] = useState(false);

  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer) return;
    const observer = new IntersectionObserver(
      ([entry]) => setLifted(entry.isIntersecting && entry.boundingClientRect.bottom <= window.innerHeight + 140),
      { threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className={cn(
        "fixed bottom-5 end-4 z-40 flex flex-col gap-3 transition-transform duration-300 motion-reduce:transition-none sm:bottom-6 sm:end-6",
        lifted && "-translate-y-20",
      )}
    >
      {children}
    </div>
  );
}
