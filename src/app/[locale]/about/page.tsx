import { ContactSection } from "@/components/contact/ContactSection";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AboutSection } from "@/components/sections/AboutSection";
import { PageHero } from "@/components/sections/PageHero";
import { WhyChooseUs } from "@/components/sections/WhyChooseUs";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pageHero.about" });
  return {
    title: t("title"),
    alternates: { languages: { ar: "/ar/about", en: "/en/about", "x-default": "/ar/about" } },
  };
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pageHero.about");

  // Remaining About sections (video, doctor bio, recovery methods, partners) come in M4/M5.
  return (
    <main>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} />
      <AboutSection variant="page" />
      <WhyChooseUs variant="band" />
      <ContactSection />
    </main>
  );
}
