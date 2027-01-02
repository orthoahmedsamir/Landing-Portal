import { cn } from "@/lib/cn";

/** Responsive 1 / 2 / 3-column grid for cards (PRD §4.3, §4.4). */
export function CardGrid({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <ul data-reveal-stagger className={cn("grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6", className)}>{children}</ul>
  );
}
