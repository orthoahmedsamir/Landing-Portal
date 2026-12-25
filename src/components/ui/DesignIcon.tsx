/* eslint-disable @next/next/no-img-element -- tiny static icons; next/image adds nothing here */
import { cn } from "@/lib/cn";

/** A colour illustration icon exported from Figma (public/images/icons). Decorative by default. */
export function DesignIcon({ name, className, alt = "" }: { name: string; className?: string; alt?: string }) {
  return (
    <img
      src={`/images/icons/${name}.webp`}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      loading="lazy"
      decoding="async"
      className={cn("h-10 w-10 object-contain", className)}
    />
  );
}
