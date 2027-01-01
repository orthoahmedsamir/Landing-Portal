import { getLocale, getTranslations } from "next-intl/server";
import { getContactInfo, whatsappLink } from "@/content/contact-info";
import { site } from "@/content/site";
import { pick } from "@/content/types";
import { Link } from "@/i18n/navigation";
import { SocialLinks } from "../contact/SocialLinks";
import { NewsletterForm } from "../forms/NewsletterForm";
import { Container } from "../ui/Container";
import { ArrowIcon, MailIcon, MapPinIcon, MobileIcon, WhatsAppIcon } from "../ui/icons";
import { Logo } from "../ui/LogoMark";

const links = [
  { href: "/", key: "home" },
  { href: "/about", key: "about" },
  { href: "/services", key: "services" },
  { href: "/articles", key: "articles" },
  { href: "/contact", key: "contact" },
] as const;

// Footer pill: every profile set in Firestore except WhatsApp (it has its own floating button).
const footerSocials = ["facebook", "instagram", "vezeeta", "tiktok", "snapchat", "linkedin"] as const;

/** Site footer (PRD §3) with the design's cut-out bottom corners on desktop. */
export async function Footer() {
  const [t, locale, contact] = await Promise.all([getTranslations(), getLocale(), getContactInfo()]);
  const year = new Date().getFullYear();

  const contactButton = (
    <Link
      href="/contact"
      className="inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-b from-primary-400 to-primary-600 px-6 text-sm font-semibold text-white shadow-[var(--shadow-button)] hover:from-primary-500 hover:to-primary-700"
    >
      <ArrowIcon className="h-4 w-4 ltr:-scale-x-100" />
      {t("footer.contactUs")}
    </Link>
  );
  const socialPill = (
    <div className="rounded-full bg-navy-700 p-1.5">
      <SocialLinks only={[...footerSocials]} size="sm" className="gap-1.5" />
    </div>
  );

  return (
    <footer className="px-2 pb-2 sm:px-4 sm:pb-4">
      <div className="relative">
        <div className="rounded-[1.75rem] bg-navy-800 text-white sm:rounded-[var(--radius-frame)]">
          <Container className="grid grid-cols-[minmax(0,1fr)] gap-10 pb-10 pt-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1.1fr_1.4fr] lg:gap-12 lg:pt-16">
            {/* Brand */}
            <div>
              <Link href="/" aria-label={t("brand.home")} className="inline-flex flex-col items-center">
                <Logo className="h-20" />
              </Link>
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/75">{t("footer.bio")}</p>
            </div>

            {/* Quick links */}
            <nav aria-labelledby="footer-links">
              <h2 id="footer-links" className="text-base font-bold text-primary-300">
                {t("footer.links")}
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {links.map((l) => (
                  <li key={l.key}>
                    <Link href={l.href} className="text-white/80 transition-colors hover:text-primary-300">
                      {t(`nav.${l.key}`)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Contact info */}
            <div>
              <h2 className="text-base font-bold text-primary-300">{t("footer.contactInfo")}</h2>
              <ul className="mt-4 space-y-3 text-sm text-white/80">
                {[contact.phone].map((p) => (
                  <li key={p.href}>
                    <a href={p.href} className="flex items-center gap-2 hover:text-primary-300">
                      <MobileIcon className="h-4 w-4 shrink-0 text-white/60" />
                      <span dir="ltr">{p.display}</span>
                    </a>
                  </li>
                ))}
                <li>
                  <a
                    href={whatsappLink(contact, t("common.whatsappMessage"))}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${t("floating.whatsapp")}: ${contact.whatsappDisplay}`}
                    className="flex items-center gap-2 hover:text-primary-300"
                  >
                    <WhatsAppIcon className="h-4 w-4 shrink-0 text-white/60" />
                    <span dir="ltr">{contact.whatsappDisplay}</span>
                  </a>
                </li>
                <li>
                  <a href={`mailto:${contact.email}`} className="flex items-center gap-2 hover:text-primary-300">
                    <MailIcon className="h-4 w-4 shrink-0 text-white/60" />
                    <span dir="ltr">{contact.email}</span>
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <MapPinIcon className="h-4 w-4 shrink-0 text-white/60" />
                  {pick(site.city, locale)}
                </li>
              </ul>
            </div>

            {/* Newsletter */}
            <div>
              <h2 className="text-base font-bold text-primary-300">{t("newsletter.title")}</h2>
              <p className="mb-4 mt-4 text-sm leading-relaxed text-white/75">{t("newsletter.text")}</p>
              <NewsletterForm />
            </div>
          </Container>

          {/* Bottom row. On mobile the contact button and socials sit in the flow; on desktop they move into the corner cut-outs. */}
          <div className="border-t border-white/10">
            <Container className="flex flex-col items-center gap-4 py-6 lg:min-h-20 lg:flex-row lg:justify-center lg:py-0">
              <div className="flex flex-wrap items-center justify-center gap-3 lg:hidden">
                {socialPill}
                {contactButton}
              </div>
              <p className="text-xs text-white/50 sm:text-sm">{t("footer.copyright", { year: String(year) })}</p>
            </Container>
          </div>
        </div>

        {/* Desktop corner cut-outs */}
        <div className="absolute bottom-0 start-0 hidden rounded-se-[1.75rem] bg-white pe-3 pt-3 lg:block">
          <span aria-hidden="true" className="corner-start absolute bottom-full start-0" />
          <span aria-hidden="true" className="corner-start absolute bottom-0 start-full" />
          {socialPill}
        </div>
        <div className="absolute bottom-0 end-0 hidden rounded-ss-[1.75rem] bg-white ps-3 pt-3 lg:block">
          <span aria-hidden="true" className="corner-end absolute bottom-full end-0" />
          <span aria-hidden="true" className="corner-end absolute bottom-0 end-full" />
          {contactButton}
        </div>
      </div>
    </footer>
  );
}
