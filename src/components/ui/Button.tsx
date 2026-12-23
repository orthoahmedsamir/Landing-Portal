import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

type Variant = "primary" | "white" | "whatsapp" | "ghost-light";
type Size = "md" | "lg";

const variants: Record<Variant, string> = {
  primary:
    "bg-gradient-to-b from-primary-400 to-primary-600 text-white shadow-[var(--shadow-button)] hover:from-primary-500 hover:to-primary-700",
  white: "bg-white text-navy-800 hover:bg-primary-50",
  whatsapp:
    "bg-whatsapp text-white shadow-[0_8px_20px_-8px_rgb(37_211_102/0.7)] hover:bg-whatsapp-600",
  "ghost-light":
    "bg-white/10 text-white ring-1 ring-inset ring-white/25 backdrop-blur hover:bg-white/20",
};

const sizes: Record<Size, string> = {
  md: "h-11 px-6 text-sm",
  lg: "h-13 px-8 text-base",
};

type Props = {
  href: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: React.ReactNode;
};

/**
 * Pill button rendered as a link.
 * Internal paths ("/about") use the locale-aware Link; tel:/mailto:/http(s) use a plain <a>.
 */
export function Button({ href, variant = "primary", size = "md", className, children }: Props) {
  const classes = cn(
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-colors duration-200",
    variants[variant],
    sizes[size],
    className,
  );

  const isExternal = /^(https?:|tel:|mailto:)/.test(href);
  if (isExternal) {
    const newTab = href.startsWith("http");
    return (
      <a
        href={href}
        className={classes}
        {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={classes}>
      {children}
    </Link>
  );
}
