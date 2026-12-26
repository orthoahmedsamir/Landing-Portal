"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { RatingView } from "@/content/ratings";
import { cn } from "@/lib/cn";
import { StarIcon } from "../ui/icons";

type Labels = { rating: string; readComment: string };

/**
 * Three looks, repeated in order (see LOOK_CYCLE):
 *  - "summary": overall-score graphic; on hover it sharpens and zooms in.
 *  - "video": phone photo; on hover a five-stars clip fades in and plays over it.
 *  - "focus": handwritten-note photo; on hover the photo sharpens and zooms in.
 * All slide the comment up from the bottom, pushing the name and stars up with it — on hover,
 * focus (tap / keyboard), or when an auto-playing carousel highlights the card (card-open variant).
 */
const LOOKS = {
  summary: { image: "/images/testimonials/rating-summary.webp", video: null },
  video: { image: "/images/testimonials/t3.webp", video: "/videos/rating-stars.mp4" },
  focus: { image: "/images/testimonials/t2.webp", video: null },
} as const;

type RatingLook = keyof typeof LOOKS;

/** Card looks in carousel order; the pattern repeats for every three ratings. */
const LOOK_CYCLE: readonly RatingLook[] = ["summary", "video", "focus"];

/** `index` is the card's position in the carousel; it picks the look from LOOK_CYCLE. */
export function RatingCard({ rating, labels, index }: { rating: RatingView; labels: Labels; index: number }) {
  const look = LOOK_CYCLE[index % LOOK_CYCLE.length];
  const { patient, comment, rate, date } = rating;
  const { image, video } = LOOKS[look];
  const videoRef = useRef<HTMLVideoElement>(null);

  const play = () => {
    const v = videoRef.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.play().catch(() => {});
  };
  const stop = () => {
    const v = videoRef.current;
    if (!v) return;
    v.pause();
    v.currentTime = 0;
  };

  // Also play while the carousel highlights this card (it sets data-active on the slide).
  useEffect(() => {
    const slide = videoRef.current?.closest("li");
    if (!slide) return;
    const sync = () => (slide.hasAttribute("data-active") ? play() : stop());
    const mo = new MutationObserver(sync);
    mo.observe(slide, { attributes: true, attributeFilter: ["data-active"] });
    return () => mo.disconnect();
  }, []); // play/stop only touch the ref, so they never go stale

  return (
    <figure
      tabIndex={0}
      aria-label={comment ? `${patient}: ${comment}` : patient}
      onMouseEnter={video ? play : undefined}
      onMouseLeave={video ? stop : undefined}
      onFocus={video ? play : undefined}
      onBlur={video ? stop : undefined}
      className="group relative isolate aspect-[3/4] cursor-pointer overflow-hidden rounded-2xl bg-navy-900 text-center text-white shadow-sm outline-none transition-shadow hover:shadow-xl focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2"
    >
      <Image
        src={image}
        alt=""
        fill
        sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 78vw"
        className={cn(
          "-z-10 object-cover transition-[scale,filter] duration-700 ease-out motion-reduce:transition-none",
          !video
            ?"scale-100 blur-[2px] brightness-90 card-open:scale-110 card-open:blur-none card-open:brightness-100"
            : "card-open:scale-105",
        )}
      />

      {video && (
        <video
          ref={videoRef}
          src={video}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          className="absolute inset-0 -z-10 h-full w-full object-cover opacity-0 transition-opacity duration-500 card-open:opacity-100 motion-reduce:hidden"
        />
      )}

      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-900 via-navy-900/80 to-transparent px-5 pb-5 pt-20 transition-[padding] duration-500 card-open:pt-28">
        <figcaption className="text-lg font-semibold">{patient}</figcaption>
        {date && <time className="mt-1 block text-sm text-white/70">{date}</time>}
        <span
          className="mt-2 flex justify-center gap-1 text-amber-400"
          role="img"
          aria-label={labels.rating.replace("{rating}", String(rate))}
        >
          {Array.from({ length: 5 }, (_, i) => (
            <StarIcon key={i} className={i < rate ? "h-5 w-5" : "h-5 w-5 opacity-30"} />
          ))}
        </span>

        {comment && (
          <>
            <span
              aria-hidden="true"
              className="mt-2 block text-xs font-medium text-white/70 transition-opacity duration-300 card-open:opacity-0"
            >
              {labels.readComment}
            </span>
            {/* 0fr → 1fr grows the comment from the bottom and lifts the caption above it. */}
            <div
              aria-hidden="true"
              className="-mt-4 grid grid-rows-[0fr] transition-[grid-template-rows,margin] duration-500 ease-out card-open:mt-0 card-open:grid-rows-[1fr] motion-reduce:transition-none"
            >
              <blockquote className="min-h-0 overflow-hidden">
                <p className="max-h-40 translate-y-6 overflow-y-auto pt-3 text-[15px] leading-relaxed whitespace-pre-line opacity-0 transition-[translate,opacity] delay-100 duration-500 ease-out card-open:translate-y-0 card-open:opacity-100 motion-reduce:transition-none">
                  &ldquo;{comment}&rdquo;
                </p>
              </blockquote>
            </div>
          </>
        )}
      </div>
    </figure>
  );
}
