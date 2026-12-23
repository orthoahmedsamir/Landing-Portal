import { cn } from "@/lib/cn";

/**
 * PLACEHOLDER logo mark (stylised "A" + foot curve).
 * TODO: replace with the client's real SVG logo.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={cn("h-10 w-10", className)}
    >
      <path
        d="M8 44 24 5l9 22"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17 31c6 0 9 3 13 9 2 3 7 4 11 2"
        stroke="var(--color-primary-400)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M33 27c2 6 6 10 11 11"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        opacity=".7"
      />
    </svg>
  );
}
