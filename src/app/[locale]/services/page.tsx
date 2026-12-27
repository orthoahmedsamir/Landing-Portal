import { ContactSection } from "@/components/contact/ContactSection";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ServiceCard } from "@/components/cards/ServiceCard";
import { PageHero } from "@/components/sections/PageHero";
import { CardGrid } from "@/components/ui/CardGrid";
import { Container } from "@/components/ui/Container";
import { listServices } from "@/content/services-firestore";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pageHero.services" });
  return {
    title: t("eyebrow"),
    description: t("title"),
    alternates: { languages: { ar: "/ar/services", en: "/en/services", "x-default": "/ar/services" } },
  };
}

export default async function ServicesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pageHero.services");
  const services = await listServices(locale);

  // Pagination (PRD FR-5) is added once there are more than 9 services.
  return (
    <main>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} />
      <Container className="py-12 lg:py-16">
        <CardGrid>
          {services.map((s) => (
            <li key={s.slug}>
              <ServiceCard service={s} />
            </li>
          ))}
        </CardGrid>
      </Container>
      <ContactSection />
    </main>
  );
}
