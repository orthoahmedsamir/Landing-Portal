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
      className="btt group relative inline-flex h-11 w-11 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-gradient-to-b from-primary-400 to-primary-600 text-white shadow-[var(--shadow-button)]"
    >
      {/* Hover: a navy circle fills the button, the arrow shoots out the top and a new one rises in. */}
      <span aria-hidden="true" className="btt__circle" />
      <ArrowUpIcon className="btt__arrow btt__arrow--out h-5 w-5" />
      <ArrowUpIcon className="btt__arrow btt__arrow--in h-5 w-5" />
    </button>
  );
}
