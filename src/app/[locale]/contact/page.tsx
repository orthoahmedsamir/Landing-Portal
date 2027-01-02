import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ActionCard } from "@/components/contact/ActionCard";
import { ClinicsSection } from "@/components/contact/ClinicsSection";
import { HelpHeading } from "@/components/contact/HelpCta";
import { SocialLinks } from "@/components/contact/SocialLinks";
import { ContactForm } from "@/components/forms/ContactForm";
import { PageHero } from "@/components/sections/PageHero";
import { Container } from "@/components/ui/Container";
import { Media } from "@/components/ui/Media";
import { getContactInfo } from "@/content/contact-info";
import { site } from "@/content/site";
import { pick } from "@/content/types";
import { cn } from "@/lib/cn";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta.pages.contact" });
  return pageMetadata({ locale, path: "/contact", title: t("title"), description: t("description") });
}

/** Contact page (PRD §4.5). */
export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, { phone }] = await Promise.all([getTranslations(), getContactInfo()]);

  return (
    <main>
      <PageHero eyebrow={t("pageHero.contact.eyebrow")} title={t("pageHero.contact.title")} />

      <section aria-labelledby="clinics-title" className="pt-12 lg:pt-16">
        <Container>
          <ClinicsSection showEyebrow={false} />
        </Container>
      </section>

      <section className="pb-16 pt-16 lg:pb-24 lg:pt-20">
        <Container>
          <HelpHeading title={t("help.title")} subtitle={t("help.subtitle")} />

          <div className="mt-12 grid items-start gap-10 lg:grid-cols-2 lg:gap-14">
            {/* Doctor banner, phone card and socials (inline-start); after the form on mobile */}
            <div className="order-2 flex flex-col gap-4 lg:order-1">
              <Media
                src={pick(site.images.contactBanner, locale)}
                alt={t("contactPage.bannerAlt")}
                sizes="(min-width: 1024px) 600px, 100vw"
                // Frame matches each language's image so nothing is cropped.
                className={cn(locale === "en" ? "aspect-[1609/977]" : "aspect-[1672/941]", "rounded-[var(--radius-card)]")}
              />
              <ActionCard
                tone="navy"
                icon="help-phone"
                title={t("help.phone.title")}
                description={t("help.phone.text")}
                cta={{ label: t("help.phone.cta"), href: phone.href }}
              />
              <div className="mt-2">
                <h2 className="text-base font-bold text-ink">{t("contactPage.followUs")}</h2>
                <SocialLinks only={["instagram", "facebook", "vezeeta", "whatsapp", "linkedin", "tiktok", "snapchat"]} className="mt-3" />
              </div>
            </div>

            <ContactForm
              id="contact-form"
              titleTone="dark"
              title={t("contactPage.formTitle")}
              subtitle={t("contactPage.formSubtitle")}
              className="order-1 scroll-mt-6 lg:order-2"
            />
          </div>
        </Container>
      </section>
    </main>
  );
}
