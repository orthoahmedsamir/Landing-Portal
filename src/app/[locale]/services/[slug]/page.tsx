import { ContactSection } from "@/components/contact/ContactSection";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { NumberedSections, RichContent } from "@/components/content/RichContent";
import { ShareBar } from "@/components/content/ShareBar";
import { ContactForm } from "@/components/forms/ContactForm";
import { PageHero } from "@/components/sections/PageHero";
import { Container } from "@/components/ui/Container";
import { Media } from "@/components/ui/Media";
import { getService, getServiceParams } from "@/content/services";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getServiceParams();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const service = getService(slug, locale);
  if (!service) return {};
  return {
    title: service.title,
    description: service.excerpt,
    alternates: {
      languages: { ar: `/ar/services/${slug}`, en: `/en/services/${slug}`, "x-default": `/ar/services/${slug}` },
    },
    openGraph: { title: service.title, description: service.excerpt, type: "website" },
  };
}

/** Service details (PRD §4.3). */
export default async function ServiceDetailsPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const service = getService(slug, locale);
  if (!service) notFound();
  const t = await getTranslations();

  return (
    <main>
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

        <RichContent blocks={service.closing} className="mt-10" />

        <div className="mt-10 flex justify-start">
          <ShareBar title={service.title} />
        </div>
      </Container>
      <ContactSection />
    </main>
  );
}
