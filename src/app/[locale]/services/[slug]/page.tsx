import { ContactSection } from "@/components/contact/ContactSection";
import type { Metadata } from "next";
import { absoluteUrl, localePath, pageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { NumberedSections, RichContent } from "@/components/content/RichContent";
import { ShareBar } from "@/components/content/ShareBar";
import { breadcrumbs, JsonLd, PHYSICIAN_ID } from "@/components/seo/StructuredData";
import { ContactForm } from "@/components/forms/ContactForm";
import { PageHero } from "@/components/sections/PageHero";
import { Container } from "@/components/ui/Container";
import { Media } from "@/components/ui/Media";
import { routing } from "@/i18n/routing";
import { findService, listServiceSlugs } from "@/content/services-firestore";

type Props = { params: Promise<{ locale: string; slug: string }> };

// Services come from Firestore: known ones are prerendered, new ones render on first visit,
// and pages refresh every minute.
export const dynamicParams = true;
export const revalidate = 60;

export async function generateStaticParams() {
  const slugs = await listServiceSlugs();
  return routing.locales.flatMap((locale) => slugs.map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const service = await findService(slug, locale);
  if (!service) return {};
  return pageMetadata({
    locale,
    path: `/services/${slug}`,
    title: service.title,
    description: service.excerpt,
    images: [service.image],
  });
}

/** Service details (PRD §4.3). */
export default async function ServiceDetailsPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const service = await findService(slug, locale);
  if (!service) notFound();
  const t = await getTranslations();
  const path = `/services/${slug}`;
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "MedicalProcedure",
      name: service.title,
      description: service.excerpt,
      url: absoluteUrl(localePath(locale, path)),
      ...(service.image && { image: absoluteUrl(service.image) }),
      inLanguage: locale,
      provider: { "@id": PHYSICIAN_ID },
    },
    breadcrumbs(locale, [
      { name: t("nav.home"), path: "" },
      { name: t("nav.services"), path: "/services" },
      { name: service.title, path },
    ]),
  ];

  return (
    <main>
      <JsonLd data={structuredData} />
      <PageHero eyebrow={t("serviceDetail.eyebrow")} title={service.title} />

      <Container className="py-12 lg:py-16">
        {/* Featured image (inline-start) + booking form (inline-end) */}
        <div className="grid items-start gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
          <Media
            src={service.image}
            alt={service.title}
            priority
            sizes="(min-width: 1024px) 620px, 100vw"
            className="aspect-[4/3] rounded-[var(--radius-card)] lg:aspect-[4/3.4]"
          />
          <ContactForm
            id="book"
            service={service.slug}
            title={t("form.bookingTitle")}
            subtitle={t("form.bookingSubtitle")}
          />
        </div>

        <RichContent blocks={service.intro} className="mt-12" />

        {/* Treatment steps (inline-start) beside a secondary image (inline-end) */}
        <div className="mt-10 grid items-center gap-10 lg:grid-cols-2">
          <NumberedSections items={service.steps} marker="dash" />
          <Media
            src={service.secondaryImage}
            alt={service.title}
            sizes="(min-width: 1024px) 560px, 100vw"
            className="aspect-[4/3] rounded-[var(--radius-card)]"
          />
        </div>

        {service.closing.length > 0 && <RichContent blocks={service.closing} className="mt-10" />}

        <div className="mt-10 flex justify-start">
          <ShareBar title={service.title} />
        </div>
      </Container>
      <ContactSection />
    </main>
  );
}
