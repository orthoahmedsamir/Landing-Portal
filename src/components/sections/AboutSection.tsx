import { getTranslations } from "next-intl/server";
import { getContactInfo, whatsappLink } from "@/content/contact-info";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import { Button } from "../ui/Button";
import { Container } from "../ui/Container";
import { AnimatedIcon } from "../ui/AnimatedIcon";
import { MailIcon } from "../ui/icons";
import { Media } from "../ui/Media";
import { Swirls } from "../ui/Swirls";
import { StatCounter } from "./StatCounter";

type Props = {
  /** `home` — text + image with stats (Home). `page` — two staggered columns + call CTA (About page). */
  variant?: "home" | "page";
};

/** About section (PRD §5.5). */
export async function AboutSection({ variant = "home" }: Props) {
  return variant === "home" ? <AboutHome /> : <AboutPage />;
}

async function Highlights({ stacked }: { stacked?: boolean }) {
  const t = await getTranslations("about.highlights");
  // Animated icons: public/images/icons/<icon>.gif + <icon>-still.webp (reduced motion).
  const items = [
    { key: "rehab", icon: "highlight-rehab" },
    { key: "normalLife", icon: "highlight-normal-life" },
  ];
  return (
    <ul className={cn("flex gap-3", stacked ? "flex-col" : "flex-col sm:flex-row sm:gap-8")}>
      {items.map(({ key, icon }) => (
        <li key={key} className="flex items-center gap-3 text-sm font-semibold text-ink sm:text-[15px]">
          {/* Figma: white rounded tile with the illustration icon */}
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-black/5">
            <AnimatedIcon name={icon} size={112} className="h-7 w-7" />
          </span>
          {t(key)}
        </li>
      ))}
    </ul>
  );
}

async function AboutHome() {
  const t = await getTranslations("about");

  return (
    <section className="relative overflow-hidden py-16 lg:py-24" aria-labelledby="about-title">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-24 h-[420px]">
        <Swirls className="text-primary-500/[0.07]" />
      </div>
      <Container className="relative grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div data-reveal="start">
          {/* Figma: small dark label above a teal title */}
          <p className="text-lg font-bold text-ink">{t("eyebrow")}</p>
          <h2 id="about-title" className="mt-1 text-2xl font-bold leading-snug text-primary-500 sm:text-3xl lg:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-5 text-sm leading-loose text-muted sm:text-base">{t("description")}</p>
          <div className="mt-6">
            <Highlights />
          </div>
          <p className="mt-6 text-sm leading-loose text-muted sm:text-base">{t("body")}</p>
          <Button href="/about" className="mt-8 min-w-40">
            {t("cta")}
          </Button>
        </div>

        <div data-reveal="end">
          <Media
            src={site.images.aboutHome}
            alt={t("imageAlt")}
            sizes="(min-width: 1024px) 560px, 100vw"
            className="aspect-[16/11] rounded-[var(--radius-card)] sm:rounded-[2rem]"
          />
          {/* Figma: three stat tiles under the photo — teal / navy / teal, with a swirl pattern */}
          <dl aria-label={t("stats.label")} className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">
            {site.stats.map((s, i) => (
              <div
                key={s.key}
                className={cn(
                  "relative flex flex-col-reverse overflow-hidden rounded-2xl px-4 py-4 text-start text-white sm:px-5 sm:py-5",
                  i === 1 ? "bg-navy-800" : "bg-primary-500",
                )}
              >
                <Swirls className="text-white/[0.08]" />
                <dt className="relative mt-0.5 text-[11px] text-white/80 sm:text-sm">{t(`stats.${s.key}`)}</dt>
                <dd className="relative text-2xl font-bold sm:text-3xl lg:text-4xl">
                  <StatCounter value={s.value} suffix={s.suffix} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Container>
    </section>
  );
}

async function AboutPage() {
  const [t, tAll, contact] = await Promise.all([getTranslations("about.page"), getTranslations(), getContactInfo()]);

  return (
    <section className="py-14 lg:py-20" aria-labelledby="about-page-title">
      <Container className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        {/* Column A (inline-start): image, body, highlights, call CTA */}
        <div className="order-2 flex flex-col gap-6 lg:order-1">
          <Media
            src={site.images.aboutPagePrimary}
            alt={t("primaryImageAlt")}
            sizes="(min-width: 1024px) 560px, 100vw"
            className="aspect-[703/250] rounded-[var(--radius-card)]"
          />
          <p className="text-sm leading-loose text-muted sm:text-base">{t("body")}</p>
          <Highlights stacked />
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            {/* Opens WhatsApp on the number from Firestore (social-links/contacts → whats) */}
            <Button
              href={whatsappLink(contact, tAll("common.whatsappMessage"))}
              variant="whatsapp"
              size="lg"
              arrows={false}
              className="h-auto gap-3 py-2.5 ps-2.5"
            >
              {/* Figma: WhatsApp logo inside the green button */}
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white">
                <AnimatedIcon name="whatsapp" size={112} className="h-7 w-7" />
              </span>
              <span className="text-start leading-tight">
                <span className="block text-xs font-medium opacity-90">{tAll("floating.whatsapp")}</span>
                <span dir="ltr" className="block text-base font-bold">
                  {contact.whatsappDisplay}
                </span>
              </span>
            </Button>
            <a
              href={`mailto:${contact.email}`}
              className="inline-flex items-center gap-2 text-sm font-semibold text-ink transition-colors hover:text-primary-500"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-50 text-primary-500">
                <MailIcon className="h-4.5 w-4.5" />
              </span>
              <span dir="ltr">{contact.email}</span>
            </a>
          </div>
        </div>

        {/* Column B (inline-end): title, intro, second image — shown first on mobile */}
        <div className="order-1 flex flex-col gap-6 lg:order-2 lg:pt-6">
          <h2 id="about-page-title" className="text-2xl font-bold leading-snug text-primary-500 sm:text-3xl">
            {t("title")}
          </h2>
          <p className="text-sm leading-loose text-muted sm:text-base">{t("intro")}</p>
          <div className="hidden lg:block">
            <Media
              src={site.images.aboutPageSecondary}
              alt={t("secondaryImageAlt")}
              sizes="560px"
              className="aspect-[4/3] rounded-[var(--radius-card)]"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
