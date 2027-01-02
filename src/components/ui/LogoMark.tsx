/* eslint-disable @next/next/no-img-element -- small static SVGs; next/image adds nothing here */
import { cn } from "@/lib/cn";

/**
 * The foot "A" logo mark from the Figma file (exported from layer Group 10-6568).
 * `onDark` uses the white version; otherwise the navy version for light backgrounds.
 */
export function LogoMark({ className, onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <img
      src={onDark ? "/images/logo-mark.svg" : "/images/logo-mark-dark.svg"}
      alt=""
      aria-hidden="true"
      width={102}
      height={113}
      className={cn("h-10 w-auto", className)}
    />
  );
}

/**
 * Full logo with the doctor's name (Figma layer "Layer 1", 10-6567).
 * `onDark` (default) uses the white version for the footer; pass `onDark={false}` for the light hero header.
 */
export function Logo({ className, onDark = true }: { className?: string; onDark?: boolean }) {
  return (
    <img
      src={onDark ? "/images/logo.svg" : "/images/logo-dark.svg"}
      alt=""
      aria-hidden="true"
      width={164}
      height={142}
      className={cn("h-16 w-auto", className)}
    />
  );
}
