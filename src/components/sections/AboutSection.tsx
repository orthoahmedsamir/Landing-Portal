import { getTranslations } from "next-intl/server";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import { Button } from "../ui/Button";
import { Container } from "../ui/Container";
import { ActivityIcon, HeartPulseIcon, PhoneIcon } from "../ui/icons";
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
  const items = [
    { key: "rehab", Icon: ActivityIcon },
    { key: "normalLife", Icon: HeartPulseIcon },
  ];
  return (
    <ul className={cn("flex gap-3", stacked ? "flex-col" : "flex-col sm:flex-row sm:gap-8")}>
      {items.map(({ key, Icon }) => (
        <li key={key} className="flex items-center gap-3 text-sm font-semibold text-ink sm:text-[15px]">
          {/* Figma: white rounded tile with a two-tone icon */}
          <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-black/5">
            <span aria-hidden="true" className="absolute end-1.5 top-1.5 h-3.5 w-3.5 rounded-full bg-primary-200/80" />
            <Icon className="relative h-5 w-5 text-navy-800" />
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
        <div>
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

        <div>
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
  const t = await getTranslations("about.page");

  return (
    <section className="py-14 lg:py-20" aria-labelledby="about-page-title">
      <Container className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        {/* Column A (inline-start): image, body, highlights, call CTA */}
        <div className="order-2 flex flex-col gap-6 lg:order-1">
          <Media
            src={site.images.aboutPagePrimary}
            alt={t("primaryImageAlt")}
            sizes="(min-width: 1024px) 560px, 100vw"
            className="aspect-[16/10] rounded-[var(--radius-card)]"
          />
          <p className="text-sm leading-loose text-muted sm:text-base">{t("body")}</p>
          <Highlights stacked />
          <div>
            <Button href={site.phone.href} variant="whatsapp" size="lg" className="h-auto gap-3 py-2.5 ps-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20">
                <PhoneIcon className="h-5 w-5" />
              </span>
              <span className="text-start leading-tight">
                <span className="block text-xs font-medium opacity-90">{t("callNow")}</span>
                <span dir="ltr" className="block text-base font-bold">
                  {site.phone.display}
                </span>
              </span>
            </Button>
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
