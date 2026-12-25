"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { analyticsEnabled, getAnalyticsSafe, trackEvent } from "@/lib/firebase";

/**
 * Firebase Analytics wiring (PRD FR-9). Renders nothing.
 * - page_view on first load and on every client-side navigation
 * - call_click / whatsapp_click for any tel: or wa.me link on the page
 * - any element with data-track="<event>" (+ optional data-track-label) logs that event
 */
export function FirebaseAnalytics() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!analyticsEnabled) return;
    void getAnalyticsSafe();

    const onClick = (e: MouseEvent) => {
      const target = e.target as Element | null;

      const tracked = target?.closest<HTMLElement>("[data-track]");
      if (tracked) {
        void trackEvent(tracked.dataset.track as Parameters<typeof trackEvent>[0], {
          label: tracked.dataset.trackLabel,
        });
        return;
      }

      const link = target?.closest<HTMLAnchorElement>("a[href]");
      if (!link) return;
      const href = link.getAttribute("href") ?? "";
      // Where on the page the click came from (header, hero, footer, floating button…).
      const explicit = link.closest("[data-placement]")?.getAttribute("data-placement");
      const placement =
        explicit ??
        (link.closest("header") ? "header" : link.closest("footer") ? "footer" : link.closest(".fixed") ? "floating" : "page");

      if (href.startsWith("tel:")) void trackEvent("call_click", { placement });
      else if (/^https:\/\/wa\.me\//.test(href)) void trackEvent("whatsapp_click", { placement });
    };

    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  useEffect(() => {
    if (!analyticsEnabled) return;
    const query = searchParams?.toString();
    // Small delay so document.title reflects the new page's metadata after a client navigation.
    const id = window.setTimeout(() => {
      void trackEvent("page_view", {
        page_path: query ? `${pathname}?${query}` : pathname,
        page_location: window.location.href,
        page_title: document.title,
      });
    }, 150);
    return () => window.clearTimeout(id);
  }, [pathname, searchParams]);

  return null;
}
