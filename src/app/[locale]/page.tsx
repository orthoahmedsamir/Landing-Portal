import { setRequestLocale } from "next-intl/server";
import { ContactSection } from "@/components/contact/ContactSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { ArticlesSection } from "@/components/sections/ArticlesSection";
import { ConferencesSection } from "@/components/sections/ConferencesSection";
import { HomeHero } from "@/components/sections/HomeHero";
import { PartnersStrip } from "@/components/sections/PartnersStrip";
import { RecoveryMethods } from "@/components/sections/RecoveryMethods";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { TestimonialsSection } from "@/components/sections/TestimonialsSection";
import { WhyChooseUs } from "@/components/sections/WhyChooseUs";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

/** Rebuild every minute so Firestore rating changes show up quickly (the layout default is 5 minutes). */
export const revalidate = 60;

/** Home (PRD §4.1) — sections in the design's order. */
export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <main>
      <HomeHero />
      <WhyChooseUs variant="overlap" />
      <AboutSection variant="home" />
      <ServicesSection />
      <RecoveryMethods />
      <ConferencesSection />
      <TestimonialsSection />
      <PartnersStrip />
      <ArticlesSection />
      <ContactSection />
      <ScrollReveal />
    </main>
  );
}
