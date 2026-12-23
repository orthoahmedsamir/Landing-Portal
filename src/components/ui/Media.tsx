import Image from "next/image";
import { cn } from "@/lib/cn";
import { ImageIcon } from "./icons";

type Props = {
  src: string | null | undefined;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** Visual tone of the placeholder shown while no real image exists. */
  tone?: "light" | "dark";
};

/**
 * Responsive image box. Size it with className (e.g. `aspect-[4/3] rounded-3xl`).
 * When `src` is missing it renders a labelled placeholder so layouts can be built before assets arrive.
 */
export function Media({ src, alt, className, sizes = "100vw", priority, tone = "light" }: Props) {
  if (src) {
    return (
      <div className={cn("relative overflow-hidden", className)}>
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className={cn(
        "relative flex flex-col items-center justify-center gap-2 overflow-hidden p-4 text-center",
        tone === "light"
          ? "bg-gradient-to-br from-primary-100 via-mint to-primary-200 text-primary-700"
          : "bg-gradient-to-br from-navy-700 via-primary-700/60 to-navy-900 text-primary-200",
        className,
      )}
    >
      <ImageIcon className="h-8 w-8 opacity-70" />
      <span className="max-w-[24ch] text-xs leading-relaxed opacity-80">{alt}</span>
    </div>
  );
}
