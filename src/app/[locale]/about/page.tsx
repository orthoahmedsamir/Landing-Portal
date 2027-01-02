import { ContactSection } from "@/components/contact/ContactSection";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AboutSection } from "@/components/sections/AboutSection";
import { DoctorBio } from "@/components/sections/DoctorBio";
import { PageHero } from "@/components/sections/PageHero";
import { PartnersStrip } from "@/components/sections/PartnersStrip";
import { RecoveryMethods } from "@/components/sections/RecoveryMethods";
import { VideoShowcase } from "@/components/sections/VideoShowcase";
import { WhyChooseUs } from "@/components/sections/WhyChooseUs";
import { site } from "@/content/site";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return pageMetadata({
    locale,
    path: "/about",
    title: t("meta.pages.about.title"),
    description: t("meta.pages.about.description"),
    images: [site.images.aboutPagePrimary],
  });
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pageHero.about");

  // About (PRD §4.2) — sections in the design's order.
  return (
    <main>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} />
      <AboutSection variant="page" />
      <WhyChooseUs variant="band" />
      <VideoShowcase />
      <DoctorBio />
      <RecoveryMethods />
      <PartnersStrip />
      <ContactSection />
    </main>
  );
}
