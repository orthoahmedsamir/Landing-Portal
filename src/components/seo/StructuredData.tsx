import { getTranslations } from "next-intl/server";
import { getClinics } from "@/content/clinics";
import type { ContactInfo } from "@/content/contact-info";
import { site } from "@/content/site";
import { pick } from "@/content/types";
import { absoluteUrl, jsonLd, localePath, SITE_URL } from "@/lib/seo";

export const PHYSICIAN_ID = `${SITE_URL}/#physician`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** Renders schema.org data as a JSON-LD <script>. */
export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(data)} />;
}

/**
 * Site-wide JSON-LD (PRD §8 SEO): the doctor as Physician / MedicalBusiness with clinics, phone and
 * social profiles, plus the WebSite. Rendered once in the locale layout, in the page language.
 */
export async function SiteStructuredData({ locale, contactInfo }: { locale: string; contactInfo: ContactInfo }) {
  const [t, clinics] = await Promise.all([getTranslations({ locale, namespace: "meta" }), getClinics(locale)]);
  const name = t("siteName");

  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Physician", "MedicalBusiness"],
        "@id": PHYSICIAN_ID,
        name,
        description: t("description"),
        url: absoluteUrl(localePath(locale)),
        image: absoluteUrl(pick(site.images.doctorBio, locale)),
        logo: absoluteUrl("/icons/icon-512.png"),
        telephone: contactInfo.phone.e164,
        medicalSpecialty: ["Musculoskeletal", "Podiatric", "Surgical"],
        knowsAbout: t.raw("knowsAbout") as string[],
        address: {
          "@type": "PostalAddress",
          addressLocality: locale === "ar" ? "القاهرة" : "Cairo",
          addressCountry: "EG",
        },
        areaServed: { "@type": "Country", name: locale === "ar" ? "مصر" : "Egypt" },
        availableLanguage: ["ar", "en"],
        sameAs: contactInfo.socials.filter((s) => s.platform !== "whatsapp").map((s) => s.url),
        ...(clinics.length > 0 && {
          location: clinics.map((c) => ({
            "@type": "MedicalClinic",
            name: c.name,
            ...(c.address && { address: c.address }),
            ...(c.phones[0] && { telephone: c.phones[0].href.replace(/^tel:/, "") }),
            ...(c.mapUrl && { hasMap: c.mapUrl }),
          })),
        }),
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: absoluteUrl(localePath(locale)),
        name,
        inLanguage: locale,
        publisher: { "@id": PHYSICIAN_ID },
      },
    ],
  };

  return <JsonLd data={data} />;
}

/** BreadcrumbList for detail pages: Home › section › current page. */
export function breadcrumbs(locale: string, items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(localePath(locale, item.path)),
    })),
  };
}
