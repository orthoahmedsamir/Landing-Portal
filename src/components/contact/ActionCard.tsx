import { cn } from "@/lib/cn";
import { Button } from "../ui/Button";
import { AnimatedIcon } from "../ui/AnimatedIcon";

type Props = {
  /** Animated icon name: needs <name>.gif and <name>-still.webp in public/images/icons (e.g. "help-form"). */
  icon: string;
  title: string;
  description: string;
  cta: { label: string; href: string };
  tone: "teal" | "navy";
  className?: string;
};

/** Coloured call-to-action card used in the "Need help?" block (PRD §5.14). */
export function ActionCard({ icon, title, description, cta, tone, className }: Props) {
  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-[var(--radius-card)] px-6 py-8 text-center text-white sm:px-10",
        tone === "teal" ? "bg-primary-500" : "bg-navy-800",
        className,
      )}
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-white shadow-md">
        <AnimatedIcon name={icon} size={112} className="h-9 w-9" />
      </span>
      <h3 className="mt-4 text-lg font-bold">{title}</h3>
      <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/85">{description}</p>
      <Button href={cta.href} variant="white" className="mt-6 w-full max-w-60 rounded-lg">
        {cta.label}
      </Button>
    </div>
  );
}
