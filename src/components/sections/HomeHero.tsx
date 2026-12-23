import { getTranslations } from "next-intl/server";
import { site, whatsappHref } from "@/content/site";
import { Header } from "../layout/Header";
import { Button } from "../ui/Button";
import { Container } from "../ui/Container";
import { ActivityIcon, HeartPulseIcon, SparkleIcon, WhatsAppIcon } from "../ui/icons";
import { Media } from "../ui/Media";
import { Swirls } from "../ui/Swirls";

/**
 * Home hero (PRD §5.1). Bottom padding leaves room for <WhyChooseUs variant="overlap">,
 * which is pulled up over the frame's bottom edge.
 */
export async function HomeHero() {
  const t = await getTranslations("hero");
  const tCommon = await getTranslations("common");
  const years = site.stats.find((s) => s.key === "years")?.value;

  return (
    <section className="px-2 pt-2 sm:px-4 sm:pt-4">
      <div className="hero-frame relative overflow-hidden rounded-[1.75rem] text-white sm:rounded-[var(--radius-frame)]">
        <Swirls className="text-white/[0.04]" />
        <Header />

        <Container className="relative grid items-center gap-10 pb-36 pt-4 sm:pb-40 lg:grid-cols-[1.05fr_1fr] lg:gap-6 lg:pb-48 lg:pt-8">
          {/* Text — first in DOM so it sits on the inline-start side (right in AR, left in EN) */}
          <div className="order-2 text-center lg:order-1 lg:text-start">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs text-primary-200 ring-1 ring-inset ring-white/15 sm:text-sm">
              <SparkleIcon className="h-3 w-3 text-primary-300" />
              {t("eyebrow")}
            </p>
            <h1 className="mt-5 text-[1.75rem] font-bold leading-[1.4] sm:text-4xl lg:text-[3.1rem] lg:leading-[1.35] ltr:lg:text-[2.6rem] ltr:lg:leading-[1.25]">
              {t.rich("title", {
                accent: (chunks) => <span className="block text-primary-300">{chunks}</span>,
              })}
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-loose text-white/75 sm:text-base lg:mx-0">
              {t("description")}
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <Button href="/contact" size="lg">
                {t("cta")}
              </Button>
              <Button href={whatsappHref(tCommon("whatsappMessage"))} variant="ghost-light" size="lg">
                <WhatsAppIcon className="h-5 w-5" />
                {t("whatsapp")}
              </Button>
            </div>
          </div>

          {/* Media */}
          <div className="relative order-1 mx-auto w-full max-w-md lg:order-2 lg:max-w-none">
            <Media
              src={site.images.heroDoctor}
              alt={t("doctorImageAlt")}
              priority
              tone="dark"
              sizes="(min-width: 1024px) 40vw, 80vw"
              className="mx-auto aspect-[5/5.4] w-[78%] rounded-t-[12rem] rounded-b-[2rem] ring-1 ring-white/10"
            />

            {/* Secondary image card — inline-end top */}
            <div className="absolute end-0 top-6 w-[36%]">
              <Media
                src={site.images.heroSecondary}
                alt={t("secondaryImageAlt")}
                tone="dark"
                sizes="200px"
                className="aspect-[4/3] rounded-2xl shadow-2xl ring-4 ring-white/10"
              />
            </div>

            {/* Floating badges */}
            <div className="animate-float absolute start-0 top-[42%] flex items-center gap-2 rounded-full bg-white/15 px-3 py-2 text-xs font-medium shadow-lg ring-1 ring-inset ring-white/25 backdrop-blur-md sm:text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-500">
                <HeartPulseIcon className="h-4 w-4" />
              </span>
              {t("badgePain")}
            </div>

            <div
              className="animate-float absolute bottom-6 end-2 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-navy-800 shadow-xl"
              style={{ animationDelay: "1.2s" }}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint text-primary-600">
                <ActivityIcon className="h-5 w-5" />
              </span>
              <span className="leading-tight">
                <span className="block text-lg font-bold">+{years}</span>
                <span className="block text-xs text-muted">{t("badgeExperience")}</span>
              </span>
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
