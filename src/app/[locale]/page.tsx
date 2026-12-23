import { ContactSection } from "@/components/contact/ContactSection";
import { setRequestLocale } from "next-intl/server";
import { AboutSection } from "@/components/sections/AboutSection";
import { ArticlesSection } from "@/components/sections/ArticlesSection";
import { HomeHero } from "@/components/sections/HomeHero";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { WhyChooseUs } from "@/components/sections/WhyChooseUs";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  // Still to come on Home (PRD §4.1): recovery methods, conferences, testimonials, partners.
  return (
    <main>
      <HomeHero />
      <WhyChooseUs variant="overlap" />
      <AboutSection variant="home" />
      <ServicesSection />
      <ArticlesSection />
      <ContactSection />
    </main>
  );
}
