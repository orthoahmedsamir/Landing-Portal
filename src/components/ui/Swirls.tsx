import { cn } from "@/lib/cn";

/** Decorative swirl lines used on hero frames and mint bands. Purely visual. */
export function Swirls({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 500"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}
    >
      <path
        d="M-40 330c120-150 330-170 420-60 70 85-40 190-130 120-80-62 30-200 190-210 190-12 260 170 470 150 170-16 210-170 340-160"
        stroke="currentColor"
        strokeWidth="38"
        strokeLinecap="round"
      />
      <path
        d="M700 520c40-120 160-190 290-150 110 34 120 150 40 170-70 18-120-60-60-130 60-70 180-60 270 20"
        stroke="currentColor"
        strokeWidth="26"
        strokeLinecap="round"
      />
    </svg>
  );
}
