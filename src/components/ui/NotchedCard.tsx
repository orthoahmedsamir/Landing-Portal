import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { ArrowIcon } from "./icons";

type Props = {
  href: string;
  /** Accessible name for the whole-card link, e.g. the card title. */
  label: string;
  className?: string;
  /** Classes for the masked card surface (background, padding). */
  surfaceClassName?: string;
  /** Open `href` (an absolute URL) in a new tab instead of client-side navigation. */
  external?: boolean;
  children: React.ReactNode;
};

/**
 * Card with a cut-out corner holding a round arrow button (PRD §2.3 #2).
 * The whole card is one link; the arrow is decorative.
 */
export function NotchedCard({ href, label, className, surfaceClassName, external, children }: Props) {
  const linkClass = "absolute inset-0 rounded-[var(--radius-card)] focus-visible:outline-offset-4";
  return (
    <article className={cn("group relative h-full", className)}>
      <div
        className={cn(
          "notched h-full rounded-[var(--radius-card)] bg-mint p-3 pb-6 transition-colors duration-300 group-hover:bg-primary-100",
          surfaceClassName,
        )}
      >
        {children}
      </div>
      <span
        aria-hidden="true"
        className="absolute bottom-0 end-0 flex h-11 w-11 items-center justify-center rounded-full bg-navy-800 text-white transition-all duration-300 group-hover:bg-primary-500 group-hover:shadow-[var(--shadow-button)]"
      >
        <ArrowIcon className="h-5 w-5 ltr:-scale-x-100" />
      </span>
      {external ? (
        <a href={href} aria-label={label} target="_blank" rel="noopener noreferrer" className={linkClass} />
      ) : (
        <Link href={href} aria-label={label} className={linkClass} />
      )}
    </article>
  );
}
