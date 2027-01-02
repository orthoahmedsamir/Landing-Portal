"use client";

import { useLocale, useTranslations } from "next-intl";
import { useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/cn";
import { GlobeIcon } from "../ui/icons";

/** Toggles between ar and en, staying on the same page (PRD §2.5, FR-11). */
export function LanguageSwitcher({ className }: { className?: string }) {
  const t = useTranslations("language");
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const next: Locale = locale === "ar" ? "en" : "ar";

  return (
    <button
      type="button"
      lang={next}
      aria-label={t("switchTo")}
      title={t("switchTo")}
      disabled={pending}
      data-track="language_switch"
      data-track-label={next}
      onClick={() => startTransition(() => router.replace(pathname, { locale: next }))}
      className={cn(
        "inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-white px-3.5 text-sm font-semibold text-navy-800 ring-1 ring-inset ring-navy-800/15 transition-colors hover:bg-primary-50 disabled:opacity-60",
        className,
      )}
    >
      <GlobeIcon className="h-4 w-4" />
      <span>{t("short")}</span>
    </button>
  );
}
