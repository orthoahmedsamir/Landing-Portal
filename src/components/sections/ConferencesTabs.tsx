"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import type { Conference, ConferenceType } from "@/content/home";
import { cn } from "@/lib/cn";
import { Carousel } from "../ui/Carousel";
import { GlobeIcon, MapPinIcon } from "../ui/icons";
import { Media } from "../ui/Media";

type Labels = {
  tabs: Record<ConferenceType, string>;
  carousel: string;
  prev: string;
  next: string;
};

const order: ConferenceType[] = ["local", "international"];
const tabIcons = { local: MapPinIcon, international: GlobeIcon };

/**
 * Tabs (local / international) + carousel of conference cards (PRD §5.8).
 * A tab is only shown when it has conferences; with one type, the tabs are hidden.
 */
export function ConferencesTabs({ conferences, labels }: { conferences: Conference[]; labels: Labels }) {
  const types = order.filter((type) => conferences.some((c) => c.type === type));
  const [active, setActive] = useState<ConferenceType>(types[0] ?? "local");
  const baseId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const items = conferences.filter((c) => c.type === active);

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
      tone="dark"
      itemClassName="w-[82%] sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]"
    >
      {items.map((c) => (
        <figure key={c.id} className="relative overflow-hidden rounded-2xl">
          <Media src={c.image} alt={c.title} tone="dark" sizes="(min-width: 1024px) 380px, 80vw" className="aspect-[4/3]" />
          <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-900/95 via-navy-900/60 to-transparent px-4 pb-4 pt-12 text-sm font-semibold text-white sm:text-base">
            {c.title}
          </figcaption>
        </figure>
      ))}
    </Carousel>
  );

  if (types.length < 2) return <div className="mt-10">{carousel}</div>;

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
                selected ? "bg-primary-500/15 text-primary-300 ring-primary-400" : "bg-white/[0.04] text-white/70 ring-white/10 hover:bg-white/[0.08]",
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
    </div>
  );
}
