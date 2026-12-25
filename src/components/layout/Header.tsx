"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { Container } from "../ui/Container";
import { CloseIcon, MenuIcon, PhoneIcon } from "../ui/icons";
import { LogoMark } from "../ui/LogoMark";
import { LanguageSwitcher } from "./LanguageSwitcher";

const links = [
  { href: "/", key: "home" },
  { href: "/about", key: "about" },
  { href: "/services", key: "services" },
  { href: "/articles", key: "articles" },
  { href: "/contact", key: "contact" },
] as const;

/** Transparent header that sits inside the dark hero frame (PRD §3). */
export function Header() {
  const t = useTranslations();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="relative z-30 text-white">
      <Container className="flex items-center justify-between gap-4 py-4 lg:py-6">
        <Link href="/" aria-label={t("brand.home")} className="flex shrink-0 flex-col items-center">
          <LogoMark className="h-11 w-11 text-white sm:h-14 sm:w-14" />
          <span dir="ltr" className="mt-1 hidden text-center leading-tight sm:block">
            <span className="block text-[11px] font-semibold">{t("brand.name")}</span>
            <span className="block text-[9px] text-white/70">{t("brand.tagline")}</span>
          </span>
        </Link>

        <nav aria-label={t("nav.label")} className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {links.map((l) => (
              <li key={l.key}>
                <Link
                  href={l.href}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  className={cn(
                    "text-[15px] transition-colors hover:text-primary-300",
                    isActive(l.href) ? "font-semibold text-primary-300" : "text-white/75",
                  )}
                >
                  {t(`nav.${l.key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          <a href={site.phone.href} className="group relative hidden items-center gap-3 pb-2 sm:flex">
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary-400/70 to-transparent" />
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-500 shadow-[var(--shadow-button)] transition-colors group-hover:bg-primary-400">
              <PhoneIcon className="h-5 w-5" />
            </span>
            <span className="leading-tight">
              <span className="block text-xs text-white/80">{t("header.callNow")}</span>
              <span dir="ltr" className="block text-base font-bold text-primary-300">
                {site.phone.display}
              </span>
            </span>
          </a>
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 ring-1 ring-inset ring-white/20 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t("nav.closeMenu") : t("nav.openMenu")}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>
      </Container>

      {open && (
        <div id="mobile-menu" className="absolute inset-x-3 top-full rounded-3xl bg-navy-900/95 p-4 shadow-2xl ring-1 ring-white/10 backdrop-blur lg:hidden">
          <nav aria-label={t("nav.label")}>
            <ul className="flex flex-col">
              {links.map((l) => (
                <li key={l.key}>
                  <Link
                    href={l.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive(l.href) ? "page" : undefined}
                    className={cn(
                      "block rounded-xl px-4 py-3 text-base",
                      isActive(l.href) ? "bg-white/10 font-semibold text-primary-300" : "text-white/85 hover:bg-white/5",
                    )}
                  >
                    {t(`nav.${l.key}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <a href={site.phone.href} className="mt-3 flex items-center justify-center gap-2 rounded-full bg-primary-500 py-3 font-semibold">
            <PhoneIcon className="h-5 w-5" />
            <span dir="ltr">{site.phone.display}</span>
          </a>
        </div>
      )}
    </header>
  );
}
