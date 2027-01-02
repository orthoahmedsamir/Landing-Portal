"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { AnimatedIcon } from "../ui/AnimatedIcon";
import { CalendarIcon, MapPinIcon, PhoneIcon } from "../ui/icons";

export type ClinicMapItem = {
  id: string;
  name: string;
  address: string | null;
  /** days: 0 = Sunday … 6 = Saturday */
  appointments: { text: string; days: number[] }[];
  phones: { display: string; href: string }[];
  /** Google Maps embed URL (no API key needed). */
  embedUrl: string;
  /** Opens the clinic in Google Maps. */
  mapUrl: string;
  /** Opens Google Maps directions to the clinic. */
  directionsUrl: string;
};

/** Auto-advance to the next clinic every this many ms. */
const ROTATE_MS = 10000;
/** After the visitor picks a clinic, wait this long before auto-advancing again. */
const USER_PAUSE_MS = 20000;

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Today as 0 = Sunday … 6 = Saturday, in the clinics' time zone (Cairo), wherever the visitor is. */
function cairoWeekday(): number {
  const name = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "Africa/Cairo" }).format(new Date());
  return WEEKDAYS.indexOf(name);
}

type Labels = {
  listLabel: string;
  showOnMap: string;
  mapTitle: string;
  directions: string;
  openMap: string;
  appointments: string;
  today: string;
};

/**
 * Every clinic with its full details (inline-start) beside a live map (inline-end).
 * Picking a clinic moves the map to it; on phones the map sits above the list and scrolls back into view.
 * The active clinic advances on its own every ROTATE_MS, wrapping to the first. It pauses while the section is
 * hovered or focused, off-screen or the tab is hidden, for a while after the visitor picks a clinic, and is off
 * for visitors who prefer reduced motion.
 * Clinics with an appointment today (Cairo time) come first; the rest keep their Firestore "sort" order.
 */
export function ClinicsMap({ clinics, labels }: { clinics: ClinicMapItem[]; labels: Labels }) {
  const [activeId, setActiveId] = useState(clinics[0].id);
  const mapRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const interacting = useRef(false);
  const pausedUntil = useRef(0);
  // Set after mount so the server render (no "today") and the first client render match.
  const [today, setToday] = useState<number | null>(null);

  useEffect(() => {
    setToday(cairoWeekday());
    // Keep it right across midnight for visitors who leave the page open.
    const t = window.setInterval(() => setToday(cairoWeekday()), 60_000);
    return () => window.clearInterval(t);
  }, []);

  // Open today first, each group in the server order (the "sort" field); stable, so ties keep that order.
  const ordered = useMemo(() => {
    if (today === null) return clinics;
    const openToday = (c: ClinicMapItem) => c.appointments.some((a) => a.days.includes(today));
    return [...clinics.filter(openToday), ...clinics.filter((c) => !openToday(c))];
  }, [clinics, today]);
  const active = ordered.find((c) => c.id === activeId) ?? ordered[0];
  const userPicked = useRef(false);

  // When the order is (re)computed — on load and at midnight — start from the top unless the visitor chose a clinic.
  useEffect(() => {
    if (!userPicked.current) setActiveId(ordered[0].id);
  }, [ordered]);

  useEffect(() => {
    if (ordered.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = rootRef.current;
    if (!root) return;
    // On screen = at least a quarter of the section inside the viewport (measured per tick; cheap every few seconds).
    const onScreen = () => {
      const r = root.getBoundingClientRect();
      const shown = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
      return shown >= Math.min(r.height, window.innerHeight) * 0.25;
    };
    const timer = window.setInterval(() => {
      if (!onScreen() || interacting.current || document.hidden || Date.now() < pausedUntil.current) return;
      setActiveId((id) => {
        const i = ordered.findIndex((c) => c.id === id);
        return ordered[(i + 1) % ordered.length].id;
      });
    }, ROTATE_MS);
    return () => {
      window.clearInterval(timer);
    };
  }, [ordered]);

  const select = (id: string) => {
    pausedUntil.current = Date.now() + USER_PAUSE_MS;
    userPicked.current = true;
    setActiveId(id);
    // Stacked layout (below lg): bring the map back into view so the change is visible.
    if (mapRef.current && !window.matchMedia("(min-width: 1024px)").matches) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      mapRef.current.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    }
  };

  return (
    <div
      ref={rootRef}
      onMouseEnter={() => (interacting.current = true)}
      onMouseLeave={() => (interacting.current = false)}
      onFocus={() => (interacting.current = true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) interacting.current = false;
      }}
      // Wider than the page container on desktop (up to 1360px, 2rem from each screen edge), centred on it.
      className="mt-10 grid gap-5 lg:mx-[calc((100%-min(1360px,100vw-4rem))/2)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8">
      <ol
        aria-label={labels.listLabel}
        className="flex flex-col gap-3"
      >
        {ordered.map((c) => {
          const selected = c.id === active.id;
          return (
            <li
              key={c.id}
              onClick={() => select(c.id)}
              className={cn(
                "group relative cursor-pointer rounded-2xl border px-4 py-3.5 transition-all duration-700 ease-out",
                selected
                  ? "border-primary-300 bg-white shadow-[var(--shadow-soft)]"
                  : "border-transparent bg-mint hover:bg-primary-100",
              )}
            >
              {/* Accent bar on the inline-start edge of the selected clinic */}
              <span
                aria-hidden="true"
                className={cn(
                  "absolute inset-y-4 start-0 w-1 rounded-e-full bg-primary-500 transition-opacity duration-700",
                  selected ? "opacity-100" : "opacity-0",
                )}
              />
              <div className="flex items-start gap-3">
                {/* Animated location pin, as on the original clinic cards */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white transition-shadow duration-700",
                    selected ? "shadow-[var(--shadow-soft)] ring-2 ring-primary-300" : "shadow-sm",
                  )}
                >
                  <AnimatedIcon name="location-pin" size={112} className="h-7 w-7" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-[15px] font-bold leading-snug text-ink">
                    <button
                      type="button"
                      aria-pressed={selected}
                      aria-label={`${c.name} — ${labels.showOnMap}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        select(c.id);
                      }}
                      className="text-start focus-visible:outline-offset-4"
                    >
                      {c.name}
                    </button>
                  </h3>

                  <ul className="mt-1.5 space-y-1 text-[13px] leading-relaxed text-ink/80">
                    {c.address && (
                      <li className="flex items-start gap-1.5">
                        <MapPinIcon className="mt-[3px] h-3.5 w-3.5 shrink-0 text-primary-500" />
                        {c.address}
                      </li>
                    )}
                    {c.appointments.length > 0 && (
                      <li className="flex items-start gap-1.5">
                        <CalendarIcon className="mt-[5px] h-3.5 w-3.5 shrink-0 text-primary-500" />
                        <span className="sr-only">{labels.appointments}:</span>
                        {/* One pill per appointment (day + time) */}
                        <ul className="flex flex-wrap gap-1.5">
                          {c.appointments.map((a) => {
                            const isToday = today !== null && a.days.includes(today);
                            return (
                              <li
                                key={a.text}
                                className={cn(
                                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors duration-700",
                                  isToday
                                    ? "border-primary-500 bg-primary-500 text-white shadow-[var(--shadow-button)]"
                                    : // Other days: gray and dimmed, so today's appointment stands out.
                                      "border-gray-200 bg-gray-100 text-ink/50",
                                )}
                              >
                                {isToday && (
                                  // Pulsing dot + "Today" tag on appointments that fall on today (Cairo time).
                                  <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/80 motion-reduce:animate-none" />
                                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-white" />
                                  </span>
                                )}
                                {a.text}
                                {isToday && (
                                  <span className="rounded-full bg-white/20 px-1.5 text-[10px] font-bold leading-4">
                                    {labels.today}
                                  </span>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </li>
                    )}
                    {c.phones.length > 0 && (
                      <li className="flex items-start gap-1.5">
                        <PhoneIcon className="mt-[3px] h-3.5 w-3.5 shrink-0 text-primary-500" />
                        <span className="flex flex-wrap gap-x-3 gap-y-1">
                          {c.phones.map((p, j) => (
                            <Fragment key={p.href}>
                              {j > 0 && (
                                <span aria-hidden="true" className="text-ink/40">
                                  -
                                </span>
                              )}
                              <a
                                href={p.href}
                                dir="ltr"
                                onClick={(e) => e.stopPropagation()}
                                className="font-semibold text-ink hover:text-primary-600"
                              >
                                {p.display}
                              </a>
                            </Fragment>
                          ))}
                        </span>
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      {/* Map: above the list on phones; beside it on desktop, as tall as the list */}
      <div
        ref={mapRef}
        className="relative order-first h-[300px] overflow-hidden rounded-[var(--radius-card)] bg-mint shadow-[var(--shadow-soft)] sm:h-[400px] lg:order-none lg:h-auto lg:min-h-[440px]"
      >
        <iframe
          key={active.id}
          src={active.embedUrl}
          title={`${labels.mapTitle}: ${active.name}`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0 animate-[map-in_900ms_ease-out] motion-reduce:animate-none"
        />
        {/* Selected clinic caption */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex justify-center sm:inset-x-4 sm:bottom-4">
          <div
            className="pointer-events-auto flex max-w-full items-center gap-3 rounded-full bg-white/95 py-2 pe-2 ps-4 shadow-[var(--shadow-soft)] backdrop-blur"
          >
            <MapPinIcon className="h-5 w-5 shrink-0 text-primary-500" />
            <span className="truncate text-sm font-bold text-ink">{active.name}</span>
            <a
              href={active.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary-500 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-primary-600"
            >
              <NavigateIcon className="h-3.5 w-3.5" />
              {labels.directions}
            </a>
            <a
              href={active.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={labels.openMap}
              title={labels.openMap}
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-primary-200 bg-white text-primary-600 transition-colors hover:border-primary-400"
            >
              <MapPinIcon className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Paper-plane "navigate" arrow for the directions buttons. */
function NavigateIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M3 11 22 2l-9 19-2-8-8-2z" />
    </svg>
  );
}
