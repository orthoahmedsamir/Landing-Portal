import Image from "next/image";
import { cn } from "@/lib/cn";
import { PlayIcon } from "../ui/icons";

type Props = {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
  /** Video posts: the cover becomes a link to the video with a play button over it. */
  video?: { href: string; label: string; caption: string };
};

/**
 * Cover for imported Facebook posts. Their images come in any shape (square infographics,
 * portrait reels), so the whole image is shown over a blurred, zoomed copy instead of cropping it.
 */
export function PostCover({ src, alt, className, priority, sizes = "(min-width: 1200px) 1150px, 100vw", video }: Props) {
  const inner = (
    <>
      <Image src={src} alt="" aria-hidden="true" fill sizes="10vw" className="scale-110 object-cover blur-2xl" />
      <div className="absolute inset-0 bg-navy-900/25" aria-hidden="true" />
      <Image src={src} alt={alt} fill priority={priority} sizes={sizes} className="object-contain" />
      {video && (
        <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-navy-900/20 transition-colors duration-300 group-hover:bg-navy-900/35">
          <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-white text-primary-500 shadow-[0_10px_30px_rgb(0_0_0/0.3)] transition-transform duration-300 group-hover:scale-110 sm:h-24 sm:w-24">
            <span className="absolute inset-0 animate-ping rounded-full bg-white/40 motion-reduce:hidden" aria-hidden="true" />
            <PlayIcon className="relative h-9 w-9 translate-x-0.5 sm:h-10 sm:w-10" />
          </span>
          <span className="rounded-full bg-navy-900/70 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-sm sm:text-sm">
            {video.caption}
          </span>
        </span>
      )}
    </>
  );

  const box = cn("group relative block overflow-hidden bg-navy-800", className);
  return video ? (
    <a href={video.href} target="_blank" rel="noopener noreferrer" aria-label={video.label} className={box}>
      {inner}
    </a>
  ) : (
    <div className={box}>{inner}</div>
  );
}

/** Small play badge for video post cards. */
export function PlayBadge({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 flex items-center justify-center bg-navy-900/15",
        className,
      )}
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-primary-500 shadow-lg backdrop-blur-sm transition-transform duration-300 group-hover:scale-110">
        <PlayIcon className="h-6 w-6 translate-x-0.5" />
      </span>
    </span>
  );
}
