"use client";

import { ArrowUpIcon } from "./icons";

/** Round button that scrolls the page back to the top (footer corner cut-out). */
export function BackToTop({ label }: { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      }}
      className="inline-flex h-11 cursor-pointer w-11 items-center justify-center rounded-full bg-gradient-to-b from-primary-400 to-primary-600 text-white shadow-[var(--shadow-button)] transition-transform hover:-translate-y-0.5 hover:from-primary-500 hover:to-primary-700"
    >
      <ArrowUpIcon className="h-5 w-5" />
    </button>
  );
}
