import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { FirebaseAnalytics } from "@/components/analytics/FirebaseAnalytics";
import { FloatingBackToTop } from "@/components/layout/FloatingBackToTop";
import { FloatingContact } from "@/components/layout/FloatingContact";
import { ContactInfoProvider } from "@/components/providers/ContactInfoProvider";
import { SiteStructuredData } from "@/components/seo/StructuredData";
import { getContactInfo } from "@/content/contact-info";
import { Footer } from "@/components/layout/Footer";
import { localeDirection, routing } from "@/i18n/routing";
import { pageMetadata, SITE_URL } from "@/lib/seo";
import "../fonts.css";
import "../globals.css";

/*
 * Fonts are self-hosted from /public/fonts (rules in src/app/fonts.css), so builds and page
 * loads never depend on Google Fonts. The Figma design uses "Helvetica Neue W23 for SKY"
 * (commercial); IBM Plex Sans Arabic + Inter stand in for it. With a licence, drop its .woff2
 * files into public/fonts, point the @font-face rules at them, and update the preloads below.
 */
const preloadFonts: Record<string, string[]> = {
  // The two weights used above the fold on each language.
  ar: ["/fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2", "/fonts/ibm-plex-sans-arabic-arabic-700-normal.woff2"],
  en: ["/fonts/inter-latin-wght-normal.woff2"],
};

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

/** Browser UI colour on mobile (matches the white page edge around the light hero). Favicons live in src/app (icon.svg, favicon.ico, apple-icon.png). */
export const viewport: Viewport = {
  themeColor: "#ffffff",
};

/** Pages are static but re-generated at most every 5 minutes, so Firestore contact changes go live. */
export const revalidate = 300;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  const siteName = t("siteName");
  return {
    // Fallback canonical/hreflang/Open Graph (the home page); other pages send their own via pageMetadata.
    ...(await pageMetadata({ locale, title: t("title"), description: t("description"), absoluteTitle: true })),
    metadataBase: new URL(SITE_URL),
    // Pages set a short title ("Services") and get "Services | Dr. …" from the template.
    title: { default: t("title"), template: `%s | ${siteName}` },
    description: t("description"),
    applicationName: siteName,
    authors: [{ name: siteName, url: SITE_URL }],
    creator: siteName,
    formatDetection: { telephone: false },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
    ...(process.env.GOOGLE_SITE_VERIFICATION && { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } }),
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const contactInfo = await getContactInfo();

  return (
    <html lang={locale} dir={localeDirection[locale]}>
      <head>
        {preloadFonts[locale].map((href) => (
          <link key={href} rel="preload" href={href} as="font" type="font/woff2" crossOrigin="anonymous" />
        ))}
      </head>
      <body>
        <SiteStructuredData locale={locale} contactInfo={contactInfo} />
        <NextIntlClientProvider>
          <ContactInfoProvider value={contactInfo}>
            {children}
            <Footer />
            <FloatingContact />
            <FloatingBackToTop />
          </ContactInfoProvider>
        </NextIntlClientProvider>
        {/* Suspense: it reads the URL search params, which must not block static rendering. */}
        <Suspense fallback={null}>
          <FirebaseAnalytics />
        </Suspense>
      </body>
    </html>
  );
}
