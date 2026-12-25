import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { AnimatedIcon } from "./AnimatedIcon";

type Props = {
  href: string;
  /** Accessible name for the whole-card link, e.g. the card title. */
  label: string;
  className?: string;
  /** Classes for the masked card surface (background, padding). */
  surfaceClassName?: string;
  /** Open `href` (an absolute URL) in a new tab instead of client-side navigation. */
  external?: boolean;
  /** `mint` on white pages (default); `white` on mint bands, as in the Figma design. */
  tone?: "mint" | "white";
  children: React.ReactNode;
};

/**
 * Card with a cut-out corner holding a round arrow button (PRD §2.3 #2).
 * The whole card is one link; the arrow is decorative.
 */
export function NotchedCard({ href, label, className, surfaceClassName, external, tone = "mint", children }: Props) {
  const linkClass = "absolute inset-0 rounded-[var(--radius-card)] focus-visible:outline-offset-4";
  return (
    // drop-shadow (not box-shadow) so the shadow follows the cut-out shape of the masked surface.
    <article
      className={cn(
        "group relative h-full",
        tone === "white" && "[filter:drop-shadow(0_8px_18px_rgb(19_32_41/0.07))]",
        className,
      )}
    >
      <div
        className={cn(
          // Sits above the full-card link but lets clicks through to it (pointer-events-none);
          // inner links opt back in with pointer-events-auto (e.g. phone numbers on clinic cards).
          "notched pointer-events-none relative z-[1] h-full rounded-[var(--radius-card)] p-3 pb-6 transition-colors duration-300",
          tone === "white" ? "bg-white group-hover:bg-primary-50" : "bg-mint group-hover:bg-primary-100",
          surfaceClassName,
        )}
      >
        {children}
      </div>
      <span
        aria-hidden="true"
        className="absolute bottom-0 end-0 flex h-11 w-11 items-center justify-center rounded-full bg-navy-800 text-white transition-all duration-300 group-hover:bg-primary-500 group-hover:shadow-[var(--shadow-button)]"
      >
        {/* Animated arrow (points to the inline end; mirrored for LTR) */}
        <AnimatedIcon name="arrow-turn" size={64} className="h-[18px] w-[18px] ltr:-scale-x-100" />
      </span>
      {external ? (
        <a href={href} aria-label={label} target="_blank" rel="noopener noreferrer" className={linkClass} />
      ) : (
        <Link href={href} aria-label={label} className={linkClass} />
      )}
    </article>
  );
}
