/* eslint-disable @next/next/no-img-element -- animated GIFs; next/image would not help here */
import { cn } from "@/lib/cn";

/**
 * Animated GIF icon from public/images/icons/<name>.gif. Visitors who prefer reduced motion get the
 * still frame <name>-still.webp instead. Decorative (hidden from screen readers).
 */
export function AnimatedIcon({ name, size, className }: { name: string; size: number; className?: string }) {
  return (
    <picture>
      <source srcSet={`/images/icons/${name}-still.webp`} media="(prefers-reduced-motion: reduce)" />
      <img
        src={`/images/icons/${name}.gif`}
        alt=""
        aria-hidden="true"
        width={size}
        height={size}
        decoding="async"
        className={cn("object-contain", className)}
      />
    </picture>
  );
}
