import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";

/**
 * Public origin of the site, used for canonical URLs, hreflang, Open Graph, the sitemap and JSON-LD.
 * Set NEXT_PUBLIC_SITE_URL to the production domain (e.g. https://example.com) — without it, links
 * fall back to the Vercel production URL, then to localhost.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  "http://localhost:3000"
).replace(/\/+$/, "");

/** Default share image (1200×630), built by scripts/make-og-image.mjs. */
export const DEFAULT_OG_IMAGE = { url: "/og-image.jpg", width: 1200, height: 630 } as const;

export const ogLocale: Record<string, string> = { ar: "ar_EG", en: "en_US" };

/** "/about" + "en" → "/en/about"; "" → "/en". */
export function localePath(locale: string, path = ""): string {
  return `/${locale}${path === "/" ? "" : path}`;
}

export function absoluteUrl(path: string): string {
  return /^https?:\/\//i.test(path) ? path : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

/** hreflang map for a path: every listed locale plus x-default → Arabic (PRD §8 SEO). */
export function languageAlternates(path = "", locales: readonly string[] = routing.locales): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const l of locales) languages[l] = localePath(l, path);
  if (locales.includes(routing.defaultLocale)) languages["x-default"] = localePath(routing.defaultLocale, path);
  return languages;
}

type PageMetaInput = {
  locale: string;
  /** Path without the locale prefix, e.g. "/about"; may include a query string. */
  path?: string;
  title?: string;
  description?: string;
  images?: (string | null | undefined)[];
  type?: "website" | "article";
  publishedTime?: string | null;
  /** Locales this page exists in (defaults to all). */
  locales?: readonly string[];
  /** Shown as the full <title>, without the "| Site name" suffix. */
  absoluteTitle?: boolean;
};

/**
 * Per-page metadata: self-referencing canonical, hreflang alternates, and complete Open Graph /
 * Twitter tags. Next.js merges metadata shallowly, so pages must send the whole openGraph object —
 * this helper keeps siteName, locale and the share image on every page.
 */
export async function pageMetadata({
  locale,
  path = "",
  title,
  description,
  images,
  type = "website",
  publishedTime,
  locales = routing.locales,
  absoluteTitle = false,
}: PageMetaInput): Promise<Metadata> {
  const siteName = (await getTranslations({ locale, namespace: "meta" }))("siteName");
  const url = localePath(locale, path);
  const ogImages = (images ?? []).filter((src): src is string => Boolean(src));
  const shareImages = ogImages.length > 0 ? ogImages.map((src) => ({ url: src })) : [DEFAULT_OG_IMAGE];
  const shareTitle = title && !absoluteTitle ? `${title} | ${siteName}` : (title ?? siteName);

  return {
    ...(title && { title: absoluteTitle ? { absolute: title } : title }),
    ...(description && { description }),
    alternates: { canonical: url, languages: languageAlternates(path, locales) },
    openGraph: {
      type,
      url,
      siteName,
      title: shareTitle,
      ...(description && { description }),
      locale: ogLocale[locale],
      alternateLocale: locales.filter((l) => l !== locale).map((l) => ogLocale[l]),
      images: shareImages,
      ...(type === "article" && publishedTime && { publishedTime }),
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      ...(description && { description }),
      images: shareImages.map((i) => i.url),
    },
  };
}

/** Safe JSON-LD for <script type="application/ld+json"> (escapes "<" so content can't close the tag). */
export function jsonLd(data: unknown): { __html: string } {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
