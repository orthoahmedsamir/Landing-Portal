import { getLocale, getTranslations } from "next-intl/server";
import { getContactInfo } from "@/content/contact-info";
import { getFooterContent } from "@/content/footer";
import { site } from "@/content/site";
import { pick } from "@/content/types";
import { Link } from "@/i18n/navigation";
import { SocialLinks } from "../contact/SocialLinks";
import { BackToTop } from "../ui/BackToTop";
import { Container } from "../ui/Container";
import { ArrowIcon, MailIcon, MapPinIcon, MobileIcon } from "../ui/icons";
import { Logo } from "../ui/LogoMark";

const links = [
  { href: "/", key: "home" },
  { href: "/about", key: "about" },
  { href: "/services", key: "services" },
  { href: "/articles", key: "articles" },
  { href: "/contact", key: "contact" },
] as const;

// Footer socials: every profile set in Firestore, in this order.
const footerSocials = ["facebook", "instagram", "vezeeta", "whatsapp", "tiktok", "snapchat", "linkedin"] as const;

/** Site footer (PRD §3) with the design's cut-out bottom corners on desktop. */
export async function Footer() {
  const locale = await getLocale();
  const [t, contact, footer] = await Promise.all([getTranslations(), getContactInfo(), getFooterContent(locale)]);
  const address = footer.address ?? pick(site.city, locale);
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
  const backToTop = <BackToTop label={t("footer.backToTop")} />;

  return (
    <footer className="px-2 pb-2 sm:px-4 sm:pb-4">
      <div className="relative">
        <div className="rounded-[1.75rem] bg-primary-700 text-white sm:rounded-[var(--radius-frame)]">
          <Container className="grid grid-cols-[minmax(0,1fr)] gap-10 pb-10 pt-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1.1fr_1.4fr] lg:gap-12 lg:pt-16">
            {/* Brand */}
            <div>
              <Link href="/" aria-label={t("brand.home")} className="inline-flex flex-col items-center">
                <Logo className="h-20" />
              </Link>
              {footer.title && <p className="mt-4 max-w-xs text-sm font-semibold leading-relaxed text-primary-200">{footer.title}</p>}
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/75">{footer.brief ?? t("footer.bio")}</p>
            </div>

            {/* Quick links */}
            <nav aria-labelledby="footer-links">
              <h2 id="footer-links" className="text-base font-bold text-primary-200">
                {t("footer.links")}
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {links.map((l) => (
                  <li key={l.key}>
                    <Link href={l.href} className="text-white/80 transition-colors hover:text-primary-200">
                      {t(`nav.${l.key}`)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Contact info */}
            <div>
              <h2 className="text-base font-bold text-primary-200">{t("footer.contactInfo")}</h2>
              <ul className="mt-4 space-y-3 text-sm text-white/80">
                {[contact.phone].map((p) => (
                  <li key={p.href}>
                    <a href={p.href} className="flex items-center gap-2 hover:text-primary-200">
                      <MobileIcon className="h-4 w-4 shrink-0 text-white/60" />
                      <span dir="ltr">{p.display}</span>
                    </a>
                  </li>
                ))}
                <li>
                  <a href={`mailto:${contact.email}`} className="flex items-center gap-2 hover:text-primary-200">
                    <MailIcon className="h-4 w-4 shrink-0 text-white/60" />
                    <span dir="ltr">{contact.email}</span>
                  </a>
                </li>
                <li>
                  {footer.mapUrl ? (
                    <a
                      href={footer.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-start gap-2 hover:text-primary-200"
                    >
                      <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-white/60" />
                      <span>{address}</span>
                    </a>
                  ) : (
                    <span className="flex items-start gap-2">
                      <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-white/60" />
                      <span>{address}</span>
                    </span>
                  )}
                </li>
              </ul>
            </div>

            {/* Social links */}
            <div>
              <h2 className="text-base font-bold text-primary-200">{t("footer.followUs")}</h2>
              <SocialLinks only={[...footerSocials]} className="mt-4 gap-3" />
            </div>
          </Container>

          {/* Bottom row. On mobile back-to-top and contact sit in the flow; on desktop they move into the corner cut-outs. */}
          <div className="border-t border-white/15">
            <Container className="flex flex-col items-center gap-4 py-6 lg:min-h-20 lg:flex-row lg:justify-center lg:py-0">
              <div data-back-to-top-slot className="flex items-center gap-3 lg:hidden">
                {backToTop}
                {contactButton}
              </div>
              <p className="text-xs text-white/75 sm:text-sm">{t("footer.copyright", { year: String(year) })}</p>
            </Container>
          </div>
        </div>

        {/* Desktop corner cut-outs */}
        <div data-back-to-top-slot className="absolute bottom-0 start-0 hidden rounded-se-[1.75rem] bg-white pe-3 pt-3 lg:block">
          <span aria-hidden="true" className="corner-start absolute bottom-full start-0" />
          <span aria-hidden="true" className="corner-start absolute bottom-0 start-full" />
          {backToTop}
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
