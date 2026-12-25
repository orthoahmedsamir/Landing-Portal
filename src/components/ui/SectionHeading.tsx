import { cn } from "@/lib/cn";
import { LogoMark } from "./LogoMark";

type Props = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  /** Number of faded "echo" copies under the title (PRD §2.3 #1). 0 = none. */
  echo?: number;
  showMark?: boolean;
  align?: "center" | "start";
  tone?: "light" | "dark";
  /** Title colour on light backgrounds: dark ink (default) or teal (e.g. Recovery section). */
  titleTone?: "ink" | "teal";
  as?: "h1" | "h2" | "h3";
  /** id on the heading, for aria-labelledby. */
  id?: string;
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  echo = 0,
  showMark = false,
  align = "center",
  tone = "light",
  titleTone = "ink",
  as: Heading = "h2",
  id,
  className,
}: Props) {
  const dark = tone === "dark";
  return (
    <div
      className={cn(
        "flex flex-col",
        align === "center" ? "items-center text-center" : "items-start text-start",
        className,
      )}
    >
      {showMark && <LogoMark className={cn("mb-1 h-12 w-12", dark ? "text-white" : "text-navy-800")} />}
      {eyebrow && (
        <p className={cn("text-base font-semibold sm:text-lg", dark ? "text-primary-300" : "text-primary-500")}>
          {eyebrow}
        </p>
      )}
      <Heading
        id={id}
        className={cn(
          "mt-1 text-2xl font-bold leading-snug sm:text-3xl lg:text-[2.5rem] lg:leading-[1.25] xl:text-[2.85rem]",
          dark
            ? Heading === "h1"
              ? "bg-gradient-to-b from-white to-white/60 bg-clip-text text-transparent" // Figma: page-header titles fade white → grey
              : "text-white"
            : titleTone === "teal"
              ? "text-primary-400"
              : "text-ink",
        )}
      >
        {title}
      </Heading>
      {Array.from({ length: echo }).map((_, i) => (
        <p
          key={i}
          aria-hidden="true"
          className={cn(
            "echo-text -mt-2 text-2xl font-bold leading-snug sm:text-3xl lg:text-[2.5rem] lg:leading-[1.25] xl:text-[2.85rem]",
            dark ? "echo-text--dark" : titleTone === "teal" && "echo-text--teal",
          )}
          style={{ opacity: 1 - i * 0.3 }}
        >
          {title}
        </p>
      ))}
      {subtitle && (
        <p className={cn("mt-3 max-w-2xl text-sm sm:text-base", dark ? "text-white/70" : "text-muted")}>
          {subtitle}
        </p>
      )}
    </div>
  );
}
