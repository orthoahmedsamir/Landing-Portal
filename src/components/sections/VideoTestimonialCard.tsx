"use client";

import { useRef, useState } from "react";
import type { Testimonial } from "@/content/home";
import { CloseIcon, PlayIcon, StarIcon } from "../ui/icons";
import { Media } from "../ui/Media";
import { youtubeEmbedUrl, youtubeId } from "@/lib/video";

type Labels = { play: string; close: string; rating: string };

/**
 * Portrait patient-video card (PRD §5.9). Only the poster loads with the page; the video
 * (YouTube or a file) loads in a dialog after the visitor presses play.
 */
export function VideoTestimonialCard({ testimonial, labels }: { testimonial: Testimonial; labels: Labels }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const { name, rating, videoUrl, poster } = testimonial;
  const ytId = videoUrl ? youtubeId(videoUrl) : null;

  const show = () => {
    setOpen(true);
    dialogRef.current?.showModal();
  };
  const hide = () => {
    dialogRef.current?.close();
  };

  return (
    <figure className="relative overflow-hidden rounded-2xl">
      <Media src={poster} alt={name} tone="dark" sizes="(min-width: 1024px) 380px, 80vw" className="aspect-[3/4]" />

      {videoUrl && (
        <button
          type="button"
          onClick={show}
          aria-label={labels.play.replace("{name}", name)}
          className="absolute inset-0 m-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-primary-600 shadow-xl transition-transform hover:scale-105"
        >
          <PlayIcon className="ms-1 h-7 w-7" />
        </button>
      )}

      <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-900/95 via-navy-900/60 to-transparent px-4 pb-4 pt-14 text-center text-white">
        <span className="block font-semibold">{name}</span>
        <span className="mt-1 flex justify-center gap-0.5 text-amber-400" role="img" aria-label={labels.rating.replace("{rating}", String(rating))}>
          {Array.from({ length: 5 }, (_, i) => (
            <StarIcon key={i} className={i < rating ? "h-4 w-4" : "h-4 w-4 opacity-30"} />
          ))}
        </span>
      </figcaption>

      {videoUrl && (
        <dialog
          ref={dialogRef}
          onClose={() => setOpen(false)}
          onClick={(e) => e.target === dialogRef.current && hide()}
          aria-label={name}
          className="m-auto w-[min(92vw,420px)] overflow-visible bg-transparent p-0 backdrop:bg-navy-900/80 backdrop:backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={hide}
            aria-label={labels.close}
            className="absolute -top-12 end-0 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
          {/* Mount the player only while open so closing stops playback. */}
          {open && (
            <div className="aspect-[9/16] overflow-hidden rounded-2xl bg-black">
              {ytId ? (
                <iframe
                  src={youtubeEmbedUrl(ytId)}
                  title={name}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              ) : (
                <video src={videoUrl} controls autoPlay playsInline className="h-full w-full object-contain" />
              )}
            </div>
          )}
        </dialog>
      )}
    </figure>
  );
}
