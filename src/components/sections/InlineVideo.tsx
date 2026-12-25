"use client";

import { useState } from "react";
import { youtubeEmbedUrl, youtubeId } from "@/lib/video";
import { PlayIcon } from "../ui/icons";
import { Media } from "../ui/Media";

type Props = {
  /** YouTube URL or a direct video file URL; null shows a placeholder. */
  url: string | null;
  /** Optional poster image; YouTube videos fall back to their own thumbnail. */
  poster?: string | null;
  title: string;
  playLabel: string;
  /** "contain" shows the whole poster on black (e.g. a portrait poster in a 16:9 frame). */
  posterFit?: "cover" | "contain";
};

/**
 * 16:9 video that loads nothing heavy until the visitor presses play (PRD §5.12 "lite embed"):
 * a poster + play button first, then the YouTube iframe or <video> on click.
 */
export function InlineVideo({ url, poster, title, playLabel, posterFit = "cover" }: Props) {
  const [playing, setPlaying] = useState(false);
  const ytId = url ? youtubeId(url) : null;
  const thumb = poster ?? (ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : null);

  if (url && playing) {
    return ytId ? (
      <iframe
        src={youtubeEmbedUrl(ytId)}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
        className="h-full w-full"
      />
    ) : (
      <video src={url} controls autoPlay playsInline className="h-full w-full bg-black object-contain" />
    );
  }

  return (
    <div className="relative h-full w-full">
      {thumb ? (
        // eslint-disable-next-line @next/next/no-img-element -- external YouTube thumbnail, no need for next/image config
        <img
          src={thumb}
          alt={url ? "" : title}
          className={posterFit === "contain" ? "h-full w-full bg-black object-contain" : "h-full w-full object-cover"}
          loading="lazy"
        />
      ) : (
        <Media src={null} alt={title} tone="dark" className="h-full w-full" />
      )}
      {url && (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={playLabel}
          className="group absolute inset-0 flex items-center justify-center bg-navy-900/20 transition-colors hover:bg-navy-900/35"
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/95 text-primary-600 shadow-xl transition-transform group-hover:scale-105 sm:h-20 sm:w-20">
            <PlayIcon className="ms-1 h-8 w-8" />
          </span>
        </button>
      )}
    </div>
  );
}
