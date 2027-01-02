"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useLocale } from "next-intl";
import { ACHIEVEMENTS_COLLECTION, toConferences, type Conference, type ConferenceType } from "@/content/achievements-shared";
import { getFirebaseApp } from "@/lib/firebase";
import { cn } from "@/lib/cn";
import { Carousel } from "../ui/Carousel";
import { ChevronIcon, ExpandIcon, GlobeIcon, ImageIcon, MapPinIcon } from "../ui/icons";
import { Media } from "../ui/Media";
import { ConferenceGallery, type GalleryLabels } from "./ConferenceGallery";

type Labels = {
  tabs: Record<ConferenceType, string>;
  carousel: string;
  prev: string;
  next: string;
  /** "View photos of {title}" */
  open: string;
  /** "View gallery" */
  view: string;
  gallery: GalleryLabels;
};

const order: ConferenceType[] = ["local", "international"];
const tabIcons = { local: MapPinIcon, international: GlobeIcon };

/**
 * Tabs (local / international) + carousel of conference cards (PRD §5.8).
 * A tab is only shown when it has conferences; with one type, the tabs are hidden.
 * Clicking a card opens that conference's photo gallery.
 */
export function ConferencesTabs({ conferences: initial, labels }: { conferences: Conference[]; labels: Labels }) {
  const conferences = useFreshConferences(initial);
  const types = order.filter((type) => conferences.some((c) => c.type === type));
  const [active, setActive] = useState<ConferenceType>(types[0] ?? "local");
  const baseId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const items = conferences.filter((c) => c.type === active);
  /** Conference whose gallery is open. */
  const [viewing, setViewing] = useState<Conference | null>(null);

  // Arrow-key navigation between tabs (WAI-ARIA tabs pattern), direction-aware.
  const onKeyDown = (e: KeyboardEvent, index: number) => {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const forward = rtl ? "ArrowLeft" : "ArrowRight";
    const back = rtl ? "ArrowRight" : "ArrowLeft";
    if (e.key !== forward && e.key !== back) return;
    e.preventDefault();
    const next = (index + (e.key === forward ? 1 : -1) + types.length) % types.length;
    setActive(types[next]);
    tabRefs.current[next]?.focus();
  };

  const carousel = (
    <Carousel
      label={labels.carousel}
      prevLabel={labels.prev}
      nextLabel={labels.next}
      autoPlay={4000}
      itemClassName="w-[82%] sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]"
    >
      {items.map((c) => {
        const extra = c.photos.slice(1, 4);
        const more = c.photos.length - 1 - extra.length;
        return (
          <button
            key={c.id}
            type="button"
            onClick={() => setViewing(c)}
            aria-label={labels.open.replace("{title}", c.title)}
            aria-haspopup="dialog"
            className="group flex h-full w-full cursor-pointer flex-col rounded-[1.25rem] bg-white p-2 text-start shadow-sm ring-1 ring-inset ring-navy-800/10 transition duration-300 hover:shadow-[var(--shadow-soft)] hover:ring-primary-400/50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-400"
          >
            {/* Photo */}
            <span className="relative block overflow-hidden rounded-xl">
              <Media
                src={c.image}
                alt=""
                tone="dark"
                sizes="(min-width: 1024px) 380px, 80vw"
                className="aspect-[4/3] transition-transform duration-700 ease-out group-hover:scale-105 group-focus-visible:scale-105 motion-reduce:transform-none"
              />
              {/* Hover veil + "open" icon */}
              <span
                aria-hidden
                className="absolute inset-0 grid place-items-center bg-navy-900/45 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                <span className="grid h-14 w-14 scale-75 place-items-center rounded-full bg-primary-500 text-white shadow-lg ring-4 ring-white/20 transition-transform duration-300 group-hover:scale-100 group-focus-visible:scale-100">
                  <ExpandIcon className="h-6 w-6" />
                </span>
              </span>
              {c.photos.length > 1 && (
                <span
                  aria-hidden
                  className="absolute end-3 top-3 flex items-center gap-1.5 rounded-full bg-navy-900/75 px-2.5 py-1 text-xs font-semibold text-white ring-1 ring-white/15 backdrop-blur-sm"
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  {c.photos.length}
                </span>
              )}
            </span>

            {/* Title + footer */}
            <span className="flex flex-1 flex-col px-2 pb-2 pt-4">
              <span className="line-clamp-2 min-h-[2lh] text-base font-semibold leading-snug text-ink sm:text-lg">{c.title}</span>
              <span className="mt-4 flex items-center justify-between gap-3 border-t border-navy-800/10 pt-3">
                <span className="flex items-center gap-1.5 text-sm font-medium text-primary-600 transition-colors group-hover:text-primary-700">
                  {labels.view}
                  <ChevronIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" />
                </span>
                {extra.length > 0 && (
                  <span aria-hidden className="flex -space-x-2 rtl:space-x-reverse">
                    {extra.map((src) => (
                      <span key={src} className="relative h-8 w-8 overflow-hidden rounded-full ring-2 ring-white">
                        <Image src={src} alt="" fill sizes="32px" className="object-cover" />
                      </span>
                    ))}
                    {more > 0 && (
                      <span className="relative grid h-8 w-8 place-items-center rounded-full bg-primary-600 text-[0.7rem] font-semibold text-white ring-2 ring-white" dir="ltr">
                        +{more}
                      </span>
                    )}
                  </span>
                )}
              </span>
            </span>
          </button>
        );
      })}
    </Carousel>
  );

  const gallery = (
    <ConferenceGallery
      title={viewing?.title ?? ""}
      photos={viewing?.photos ?? []}
      startAt={viewing ? 0 : null}
      onClose={() => setViewing(null)}
      labels={labels.gallery}
    />
  );

  if (types.length < 2)
    return (
      <div className="mt-10">
        {carousel}
        {gallery}
      </div>
    );

  return (
    <div className="mt-8">
      <div role="tablist" className="mx-auto flex w-fit gap-4">
        {types.map((type, i) => {
          const Icon = tabIcons[type];
          const selected = type === active;
          return (
            <button
              key={type}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              id={`${baseId}-tab-${type}`}
              role="tab"
              type="button"
              aria-selected={selected}
              aria-controls={`${baseId}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(type)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={cn(
                "flex min-w-36 flex-col items-center gap-2 rounded-xl px-6 py-4 text-sm font-medium ring-1 ring-inset transition-colors sm:min-w-48",
                selected ? "bg-primary-500 text-white shadow-[var(--shadow-button)] ring-primary-500" : "bg-white text-muted ring-navy-800/10 hover:bg-primary-100",
              )}
            >
              <Icon className="h-6 w-6" />
              {labels.tabs[type]}
            </button>
          );
        })}
      </div>
      <div id={`${baseId}-panel`} role="tabpanel" aria-labelledby={`${baseId}-tab-${active}`} className="mt-10">
        {carousel}
      </div>
      {gallery}
    </div>
  );
}

/**
 * Live list: the server render can be up to a minute old (page + data caching), so the browser
 * subscribes to the collection — a conference added, edited or removed in the Firebase console
 * shows on open pages within a second or two, no refresh needed. The Firestore SDK is loaded
 * after the page so it never slows the first paint. Keeps the server list if Firestore is
 * unreachable or returns nothing usable.
 */
function useFreshConferences(initial: Conference[]): Conference[] {
  const locale = useLocale();
  const [conferences, setConferences] = useState(initial);

  useEffect(() => {
    const app = getFirebaseApp();
    if (!app) return;
    let unsubscribe: (() => void) | undefined;
    let cancelled = false;
    (async () => {
      try {
        const { getFirestore, collection, onSnapshot } = await import("firebase/firestore");
        if (cancelled) return;
        unsubscribe = onSnapshot(
          collection(getFirestore(app), ACHIEVEMENTS_COLLECTION),
          (snap) => {
            const fresh = toConferences(
              snap.docs.map((d) => ({ id: d.id, data: d.data() })),
              locale,
            );
            if (fresh.length > 0) setConferences(fresh);
          },
          (err) => console.warn("[achievements] live updates stopped, keeping current list:", err),
        );
      } catch (err) {
        console.warn("[achievements] live updates unavailable, keeping server list:", err);
      }
    })();
    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [locale]);

  return conferences;
}
