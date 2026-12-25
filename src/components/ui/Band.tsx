import { cn } from "@/lib/cn";
import { Container } from "./Container";
import { Swirls } from "./Swirls";

/** Full-width rounded mint band with decorative swirls (used by Services, Articles, Why-us). */
export function Band({
  labelledBy,
  className,
  children,
}: {
  labelledBy?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn("px-2 py-10 sm:px-4 lg:py-14", className)} aria-labelledby={labelledBy}>
      <div className="relative mx-auto max-w-[1400px] overflow-hidden rounded-[1.75rem] bg-mint/70 py-14 sm:rounded-[var(--radius-frame)] lg:py-20">
        <Swirls className="text-primary-500/[0.07]" />
        <Container className="relative">{children}</Container>
      </div>
    </section>
  );
}
