import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

type Variant = "primary" | "white" | "whatsapp" | "ghost-light";
type Size = "md" | "lg";

/**
 * Resting look plus the hover-fill colours read by `.btn-fx` in globals.css:
 * --btn-fill (circle that fills the button), --btn-fill-text (label on it), --btn-ring (ring that spreads out),
 * --btn-shadow (drop shadow kept under the ring).
 */
export const buttonVariants: Record<Variant, string> = {
  primary:
    "bg-gradient-to-b from-primary-400 to-primary-600 text-white [--btn-fill:var(--color-navy-800)] [--btn-ring:color-mix(in_srgb,var(--color-primary-400)_35%,transparent)] [--btn-shadow:var(--shadow-button)]",
  white:
    "bg-white text-navy-800 [--btn-fill:var(--color-primary-500)] [--btn-ring:rgb(255_255_255/0.45)]",
  whatsapp:
    "bg-whatsapp text-white [--btn-fill:#128c7e] [--btn-ring:rgb(37_211_102/0.35)] [--btn-shadow:0_8px_20px_-8px_rgb(37_211_102/0.7)]",
  "ghost-light":
    "bg-white/10 text-white ring-1 ring-inset ring-white/25 backdrop-blur [--btn-fill:#fff] [--btn-fill-text:var(--color-navy-800)] [--btn-ring:rgb(255_255_255/0.3)]",
};

const sizes: Record<Size, string> = {
  md: "h-11 px-10 text-sm",
  lg: "h-13 px-12 text-base",
};

/** Classes for the pill; pass `arrows` when the content is a <ButtonContent> with arrows. */
export function buttonClasses({
  variant = "primary",
  size = "md",
  arrows = true,
  className,
}: { variant?: Variant; size?: Size; arrows?: boolean; className?: string }) {
  return cn(
    "btn-fx inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap",
    arrows && "btn-fx--arrows",
    buttonVariants[variant],
    sizes[size],
    className,
  );
}

/** Straight arrow pointing in the reading direction (flipped in RTL by CSS). */
function FxArrow({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
      <path d="M16.17 11 10.8 5.64l1.42-1.42L20 12l-7.78 7.78-1.42-1.42L16.17 13H4v-2h12.17Z" />
    </svg>
  );
}

/** Inner markup for `.btn-fx`: leading/trailing arrows, the fill circle and the label. */
export function ButtonContent({ arrows = true, children }: { arrows?: boolean; children: React.ReactNode }) {
  return (
    <>
      {arrows && <FxArrow className="btn-fx__arrow btn-fx__arrow--in" />}
      <span aria-hidden="true" className="btn-fx__circle" />
      <span className="btn-fx__text">{children}</span>
      {arrows && <FxArrow className="btn-fx__arrow btn-fx__arrow--out" />}
    </>
  );
}

type Props = {
  href: string;
  variant?: Variant;
  size?: Size;
  /** Sliding arrows on hover (default). Turn off when the content brings its own icon. */
  arrows?: boolean;
  className?: string;
  children: React.ReactNode;
};

/**
 * Pill button rendered as a link.
 * Internal paths ("/about") use the locale-aware Link; tel:/mailto:/http(s) use a plain <a>.
 */
export function Button({ href, variant = "primary", size = "md", arrows = true, className, children }: Props) {
  const classes = buttonClasses({ variant, size, arrows, className });
  const content = <ButtonContent arrows={arrows}>{children}</ButtonContent>;

  const isExternal = /^(https?:|tel:|mailto:)/.test(href);
  if (isExternal) {
    const newTab = href.startsWith("http");
    return (
      <a
        href={href}
        className={classes}
        {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {content}
      </a>
    );
  }

  return (
    <Link href={href} className={classes}>
      {content}
    </Link>
  );
}
