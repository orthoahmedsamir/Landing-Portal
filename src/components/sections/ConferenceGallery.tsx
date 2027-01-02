"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import { cn } from "@/lib/cn";
import { ChevronIcon, CloseIcon } from "../ui/icons";

export type GalleryLabels = {
  close: string;
  prev: string;
  next: string;
  /** "{current} of {total}" */
  counter: string;
  thumbnails: string;
  /** "{title} — photo {n}" */
  photoAlt: string;
};

type Props = {
  title: string;
  photos: string[];
  /** Photo to open on; null keeps the gallery closed. */
  startAt: number | null;
  onClose: () => void;
  labels: GalleryLabels;
};

const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ""));

/** Minimum horizontal travel (px) for a swipe to change photo. */
const SWIPE_PX = 50;

/**
 * Full-screen photo gallery for a conference (native <dialog>: focus trap, Escape and top layer for
 * free). Arrow keys / swipe / buttons move between photos — "next" goes toward the inline end, so
 * it follows the reading direction in Arabic. A thumbnail strip jumps straight to a photo.
 */
export function ConferenceGallery({ title, photos, startAt, onClose, labels }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const thumbsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const touchX = useRef<number | null>(null);
  const [index, setIndex] = useState(0);
  const open = startAt !== null;
  const total = photos.length;

  // Open / close the native dialog with the prop; lock page scroll while open.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (startAt !== null) {
      setIndex(startAt);
      if (!dialog.open) dialog.showModal();
      const { overflow } = document.documentElement.style;
      document.documentElement.style.overflow = "hidden";
      return () => {
        document.documentElement.style.overflow = overflow;
      };
    }
    if (dialog.open) dialog.close();
  }, [open, startAt]);

  const go = useCallback((step: number) => setIndex((i) => (i + step + total) % total), [total]);

  // Keep the active thumbnail in view.
  useEffect(() => {
    if (open) thumbsRef.current[index]?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [index, open]);

  // Warm the cache for the neighbours so moving feels instant.
  const neighbours = total > 1 ? [...new Set([(index + 1) % total, (index - 1 + total) % total])] : [];

  const onKeyDown = (e: KeyboardEvent) => {
    if (total < 2 || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    e.preventDefault();
    go((e.key === "ArrowRight") !== rtl ? 1 : -1);
  };

  const onTouchStart = (e: TouchEvent) => {
    touchX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: TouchEvent) => {
    if (touchX.current === null || total < 2) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) < SWIPE_PX) return;
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    // Swiping toward the inline start brings the next photo in.
    go((dx < 0) !== rtl ? 1 : -1);
  };

  const navButton =
    "absolute top-1/2 z-10 grid h-11 w-11 cursor-pointer -translate-y-1/2 btn-icon-fx place-items-center rounded-full bg-white/10 text-white ring-1 ring-white/20 backdrop-blur-md hover:bg-primary-500 hover:ring-primary-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-300 sm:h-12 sm:w-12";

  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={onKeyDown}
      // Click on the backdrop area (the dialog itself, not its content) closes it.
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-navy-900/95 p-0 text-white backdrop:bg-navy-900/80 backdrop:backdrop-blur-sm open:flex open:flex-col"
    >
      {open && (
        <>
          {/* Header: title, counter, close */}
          <div className="flex items-center gap-4 px-4 pt-4 sm:px-8 sm:pt-6">
            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-semibold sm:text-lg">{title}</p>
              <p className="mt-0.5 text-sm text-primary-300" aria-live="polite">
                {fill(labels.counter, { current: index + 1, total })}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={labels.close}
              autoFocus
              className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full bg-white/10 ring-1 ring-white/20 transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-300"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>

          {/* Stage */}
          <div
            className="relative min-h-0 flex-1 px-2 py-4 sm:px-20 sm:py-6"
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
            onClick={(e) => e.target === e.currentTarget && onClose()}
          >
            <div className="relative h-full w-full">
              {/* Shown until the photo paints over it (first open of a large photo can take a moment). */}
              <span aria-hidden className="absolute left-1/2 top-1/2 -ml-5 -mt-5 h-10 w-10 animate-spin rounded-full border-2 border-white/15 border-t-primary-400" />
              <Image
                key={photos[index]}
                src={photos[index]}
                alt={fill(labels.photoAlt, { title, n: index + 1 })}
                fill
                sizes="100vw"
                priority
                className="animate-[gallery-in_.35s_ease-out] object-contain"
              />
            </div>
            {neighbours.map((n) => (
              <Image key={`pre-${n}`} src={photos[n]} alt="" fill sizes="100vw" className="invisible" aria-hidden />
            ))}

            {total > 1 && (
              <>
                <button type="button" onClick={() => go(-1)} aria-label={labels.prev} className={cn(navButton, "btn-icon-fx--back start-3 sm:start-6")}>
                  <ChevronIcon className="h-5 w-5 -scale-x-100 rtl:scale-x-100" />
                </button>
                <button type="button" onClick={() => go(1)} aria-label={labels.next} className={cn(navButton, "end-3 sm:end-6")}>
                  <ChevronIcon className="h-5 w-5 rtl:-scale-x-100" />
                </button>
              </>
            )}
          </div>

          {/* Thumbnails */}
          {total > 1 && (
            <div className="px-4 pb-4 sm:pb-6">
              <ul aria-label={labels.thumbnails} className="mx-auto flex w-fit max-w-full gap-2 overflow-x-auto p-1 [scrollbar-width:none]">
                {photos.map((src, i) => (
                  <li key={src} className="shrink-0">
                    <button
                      ref={(el) => {
                        thumbsRef.current[i] = el;
                      }}
                      type="button"
                      onClick={() => setIndex(i)}
                      aria-label={fill(labels.photoAlt, { title, n: i + 1 })}
                      aria-current={i === index}
                      className={cn(
                        "relative block h-14 w-20 cursor-pointer overflow-hidden rounded-lg bg-white/5 ring-2 transition sm:h-16 sm:w-24",
                        i === index ? "opacity-100 ring-primary-400" : "opacity-50 ring-transparent hover:opacity-90",
                      )}
                    >
                      <Image src={src} alt="" fill sizes="96px" className="object-cover" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </dialog>
  );
}
