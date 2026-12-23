import { getTranslations } from "next-intl/server";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import { Button } from "../ui/Button";
import { Container } from "../ui/Container";
import { ActivityIcon, ArrowIcon, HeartPulseIcon, PhoneIcon } from "../ui/icons";
import { Media } from "../ui/Media";
import { SectionHeading } from "../ui/SectionHeading";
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
    <ul className={cn("flex gap-3", stacked ? "flex-col" : "flex-col sm:flex-row sm:gap-6")}>
      {items.map(({ key, Icon }) => (
        <li key={key} className="flex items-center gap-3 text-sm font-semibold text-ink sm:text-[15px]">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-mint text-primary-600">
            <Icon className="h-[18px] w-[18px]" />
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
    <section className="py-16 lg:py-24" aria-labelledby="about-title">
      <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <SectionHeading
            id="about-title"
            align="start"
            eyebrow={t("eyebrow")}
            title={t("title")}
          />
          <p className="mt-5 text-sm leading-loose text-muted sm:text-base">{t("description")}</p>
          <div className="mt-6">
            <Highlights />
          </div>
          <Button href="/about" className="mt-8">
            {t("cta")}
            <ArrowIcon className="h-4 w-4 ltr:-scale-x-100" />
          </Button>
        </div>

        <div className="relative pb-12">
          <Media
            src={site.images.aboutHome}
            alt={t("imageAlt")}
            sizes="(min-width: 1024px) 560px, 100vw"
            className="aspect-[5/4] rounded-[var(--radius-card)] sm:rounded-[2rem]"
          />
          <dl
            aria-label={t("stats.label")}
            className="absolute inset-x-3 bottom-0 grid grid-cols-3 gap-2 sm:inset-x-6 sm:gap-3"
          >
            {site.stats.map((s, i) => (
              <div
                key={s.key}
                className={cn(
                  "flex flex-col-reverse items-center rounded-2xl px-2 py-4 text-center text-white shadow-lg sm:py-5",
                  i === 0 ? "bg-primary-500" : "bg-navy-800",
                )}
              >
                <dt className="mt-1 text-[11px] text-white/75 sm:text-sm">{t(`stats.${s.key}`)}</dt>
                <dd className="text-2xl font-bold sm:text-3xl">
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
