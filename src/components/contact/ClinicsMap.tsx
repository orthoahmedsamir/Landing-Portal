"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { AnimatedIcon } from "../ui/AnimatedIcon";
import { CalendarIcon, MapPinIcon, PhoneIcon } from "../ui/icons";
import { ClinicsGoogleMap } from "./ClinicsGoogleMap";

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
  /** Pin position on the Google map; null → found from `geocodeQuery`. */
  position: { lat: number; lng: number } | null;
  geocodeQuery: string;
};

/** Maps JavaScript API settings; without them the section falls back to the one-clinic embed. */
export type GoogleMapsConfig = { apiKey: string; mapId: string; locale: string };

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
  showAll: string;
};

/**
 * Every clinic as a card in a grid, with a map full width underneath.
 * Nothing is selected until the visitor picks a clinic (card or map pin); there is no automatic selection.
 * With a Google Maps key the map pins every clinic: it starts with all of them in view, and picking a clinic flies to
 * it, with directions in the caption; "show all" clears the pick and zooms back out. Without a key it embeds the
 * picked clinic (the first one until then). Picking a clinic scrolls the map into view when it is mostly off-screen.
 * Clinics with an appointment today (Cairo time) come first; the rest keep their Firestore "sort" order.
 */
export function ClinicsMap({
  clinics,
  labels,
  google,
}: {
  clinics: ClinicMapItem[];
  labels: Labels;
  google?: GoogleMapsConfig;
}) {
  // The clinic the visitor picked; null until they pick one (or after "show all").
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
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
  const selected = ordered.find((c) => c.id === selectedId) ?? null;
  // What the one-clinic embed shows: the picked clinic, else the first one.
  const shown = selected ?? ordered[0];

  const select = (id: string) => {
    setSelectedId(id);
    // The map sits under the cards: bring it into view when less than half of it is showing.
    const map = mapRef.current;
    if (map) {
      const r = map.getBoundingClientRect();
      const shown = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
      if (shown < r.height / 2) {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        map.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      }
    }
  };

  // One-clinic Google embed: the map when there is no API key, and the fallback if the Maps script fails.
  const embed = (
    <iframe
      key={shown.id}
      src={shown.embedUrl}
      title={`${labels.mapTitle}: ${shown.name}`}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      allowFullScreen
      className="absolute inset-0 h-full w-full border-0 animate-[map-in_900ms_ease-out] motion-reduce:animate-none"
    />
  );

  return (
    <div
      // Wider than the page container on desktop (up to 1360px, 2rem from each screen edge), centred on it.
      className="mt-10 flex flex-col gap-6 lg:mx-[calc((100%-min(1360px,100vw-4rem))/2)] lg:gap-8"
    >
      {/* Clinic cards */}
      <ol
        aria-label={labels.listLabel}
        className={cn(
          "grid gap-4 sm:grid-cols-2 lg:gap-5",
          ordered.length >= 3 && "lg:grid-cols-3",
          ordered.length === 1 && "sm:grid-cols-1",
        )}
      >
        {ordered.map((c) => {
          const isSelected = c.id === selectedId;
          return (
            <li
              key={c.id}
              onClick={() => select(c.id)}
              className={cn(
                "group relative cursor-pointer transition-transform duration-500 ease-out",
                isSelected ? "-translate-y-1" : "hover:-translate-y-0.5",
              )}
            >
              {/* Card surface with the cut-out corner that holds the round arrow (same shape as NotchedCard) */}
              <div
                className={cn(
                  "notched flex h-full flex-col rounded-[var(--radius-card)] p-4 pb-7 transition-colors duration-500",
                  isSelected ? "bg-primary-100" : "bg-mint group-hover:bg-primary-50",
                )}
              >
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white transition-shadow duration-500",
                      isSelected && "shadow-[var(--shadow-soft)] ring-2 ring-primary-300",
                    )}
                  >
                    <AnimatedIcon name="location-pin" size={112} className="h-7 w-7" />
                  </span>
                  <h3 className="min-w-0 flex-1 text-[15px] font-bold leading-snug text-ink">{c.name}</h3>
                  {/* Open today (Cairo time): badge in the top corner */}
                  {today !== null && c.appointments.some((x) => x.days.includes(today)) && (
                    <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-primary-500 px-2.5 py-1 text-[11px] font-bold leading-none text-white shadow-[var(--shadow-button)]">
                      <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/80 motion-reduce:animate-none" />
                        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-white" />
                      </span>
                      {labels.today}
                    </span>
                  )}
                </div>

                <ul className="mt-4 space-y-2 pe-10 text-[13px] leading-relaxed text-ink/80">
                  {c.address && (
                    <li className="flex items-start gap-2">
                      <MapPinIcon className="mt-[3px] h-4 w-4 shrink-0 text-ink/70" />
                      {c.address}
                    </li>
                  )}
                  {c.appointments.length > 0 && (
                    <li className="flex items-start gap-2">
                      <CalendarIcon className="mt-[3px] h-4 w-4 shrink-0 text-ink/70" />
                      <span className="sr-only">{labels.appointments}:</span>
                      {/* One pill per appointment (day + time) */}
                      <ul className="flex flex-wrap gap-1.5">
                        {c.appointments.map((a) => {
                          const isToday = today !== null && a.days.includes(today);
                          return (
                            <li
                              key={a.text}
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors duration-500",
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
                    <li className="flex items-start gap-2">
                      <PhoneIcon className="mt-[3px] h-4 w-4 shrink-0 text-ink/70" />
                      <span className="flex flex-wrap gap-x-2 gap-y-1">
                        {c.phones.map((p, j) => (
                          <Fragment key={p.href}>
                            {j > 0 && (
                              <span aria-hidden="true" className="text-ink/30">
                                ·
                              </span>
                            )}
                            <a
                              href={p.href}
                              dir="ltr"
                              onClick={(e) => e.stopPropagation()}
                              className="font-semibold text-ink transition-colors hover:text-primary-600"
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

              {/* Round arrow in the cut-out corner: shows this clinic on the map */}
              <button
                type="button"
                aria-pressed={isSelected}
                aria-label={`${c.name} — ${labels.showOnMap}`}
                title={labels.showOnMap}
                onClick={(e) => {
                  e.stopPropagation();
                  select(c.id);
                }}
                className={cn(
                  "absolute bottom-0 end-0 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-white transition-all duration-300 focus-visible:outline-offset-4",
                  isSelected
                    ? "bg-primary-500 shadow-[var(--shadow-button)]"
                    : "bg-navy-800 group-hover:bg-primary-500 group-hover:shadow-[var(--shadow-button)]",
                )}
              >
                {/* Animated arrow (points to the inline end; mirrored for LTR) */}
                <AnimatedIcon name="arrow-turn" size={64} className="h-[18px] w-[18px] ltr:-scale-x-100" />
              </button>
            </li>
          );
        })}
      </ol>

      {/* Map of the selected clinic, full width under the cards */}
      <div
        ref={mapRef}
        className="relative h-[320px] scroll-mt-24 overflow-hidden rounded-[var(--radius-card)] bg-mint shadow-[var(--shadow-soft)] ring-1 ring-primary-100 sm:h-[420px] lg:h-[480px]"
      >
        {google ? (
          <ClinicsGoogleMap
            apiKey={google.apiKey}
            mapId={google.mapId}
            locale={google.locale}
            title={labels.mapTitle}
            clinics={ordered}
            activeId={selectedId}
            focused={selectedId !== null}
            onSelect={select}
            showAllLabel={labels.showAll}
            openMapLabel={labels.openMap}
            onShowAll={() => setSelectedId(null)}
            fallback={embed}
          />
        ) : (
          embed
        )}
        {/* Caption for the picked clinic (with the embed: the clinic it shows) */}
        {(selected || !google) && (
          <div className="pointer-events-none absolute inset-x-3 bottom-3 z-[1] flex justify-center sm:inset-x-4 sm:bottom-4">
            <div
              key={shown.id}
              className="pointer-events-auto flex max-w-full items-center gap-3 rounded-full bg-white/95 py-2 pe-2 ps-4 shadow-[var(--shadow-soft)] backdrop-blur animate-[map-in_600ms_ease-out] motion-reduce:animate-none"
            >
              <MapPinIcon className="h-5 w-5 shrink-0 text-primary-500" />
              <span className="min-w-0 truncate text-sm font-bold text-ink">{shown.name}</span>
              {/* First phone number: tapping it calls the clinic */}
              {shown.phones[0] && (
                <a
                  href={shown.phones[0].href}
                  dir="ltr"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-primary-200 bg-white px-3 py-1.5 text-xs font-bold text-ink transition-colors hover:border-primary-400 hover:text-primary-600"
                >
                  <PhoneIcon className="h-3.5 w-3.5 text-primary-500" />
                  {shown.phones[0].display}
                </a>
              )}
              <a
                href={shown.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary-500 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-primary-600"
              >
                <NavigateIcon className="h-3.5 w-3.5" />
                {labels.directions}
              </a>
              <a
                href={shown.mapUrl}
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
        )}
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
