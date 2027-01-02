import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { getHeroContent } from "@/content/hero";
import { heroSlides, site } from "@/content/site";
import { pick } from "@/content/types";
import { Header } from "../layout/Header";
import { Button } from "../ui/Button";
import { Container } from "../ui/Container";
import { SparkleIcon } from "../ui/icons";
import { HeroFloatingIcons } from "./HeroFloatingIcons";
import { HeroMediaSlider } from "./HeroMediaSlider";

/**
 * Home hero (PRD §5.1): light frame with the doctor photo (podium over a teal wave) on the inline-end side.
 * Bottom padding leaves room for <WhyChooseUs variant="overlap">, which is pulled up over the frame's bottom edge.
 */
export async function HomeHero() {
  const [t, locale] = await Promise.all([getTranslations("hero"), getLocale()]);
  // Text from Firestore (collection "content"); messages/*.json fill any missing field.
  const content = await getHeroContent(locale);
  const photo = pick(site.images.heroPhoto, locale);

  return (
    <section className="px-2 pt-2 sm:px-4 sm:pt-4">
      <div className="hero-frame hero-frame--light relative overflow-hidden rounded-[1.75rem] text-ink sm:rounded-[var(--radius-frame)]">
        {/* Desktop: the photo sits on the frame's bottom edge, flush with its outer side (left in AR, right in EN),
            sized by width (capped) so the doctor's head stays below the header; its top and inner edge fade out.
            `sizes` is 1px below lg so phones only fetch a tiny placeholder for this copy. */}
        <Image
          src={photo}
          alt={t("doctorImageAlt")}
          width={1312}
          height={1199}
          priority
          sizes="(min-width: 1024px) min(58vw, 46rem), 1px"
          className="hero-photo hero-photo-in absolute bottom-0 left-0 hidden h-auto w-[58%] max-w-[46rem] ltr:left-auto ltr:right-0 lg:block"
        />

        <Header onDark={false} />

        {/* Figma: column of small decorative dots at the hero's inline-start edge */}
        <div aria-hidden="true" className="hero-dots absolute start-5 top-1/2 hidden -translate-y-1/2 grid-cols-3 gap-2.5 lg:grid">
          {Array.from({ length: 18 }, (_, i) => (
            <span key={i} style={{ animationDelay: `${0.3 + i * 0.04}s` }} className="h-1.5 w-1.5 rounded-full bg-primary-500/30" />
          ))}
        </div>

        <Container className="relative grid items-center gap-8 pb-36 pt-2 sm:pb-40 lg:min-h-[34rem] lg:grid-cols-[1fr_1.05fr] lg:gap-4 lg:pb-44 lg:pt-6">
          {/* Text — first in DOM so it sits on the inline-start side (right in AR, left in EN) */}
          <div className="relative z-10 order-2 text-center lg:order-1 lg:text-start">
            <p style={{ animationDelay: "0.1s" }} className="hero-rise inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-medium text-primary-600 ring-1 ring-inset ring-primary-500/30 sm:text-sm">
              <SparkleIcon className="h-3 w-3" />
              {content.slogan ?? t("eyebrow")}
            </p>
            <h1 style={{ animationDelay: "0.2s" }} className="hero-rise mt-5 text-[1.85rem] font-bold leading-[1.45] sm:text-4xl lg:text-[3rem] lg:leading-[1.4] ltr:lg:text-[2.6rem] ltr:lg:leading-[1.25]">
              {content.title ?? t("title")}
            </h1>
            <p style={{ animationDelay: "0.35s" }} className="hero-rise mx-auto mt-5 max-w-xl text-base font-semibold leading-relaxed text-primary-600 sm:text-lg lg:mx-0">
              {content.subtitle ?? t("lead")}
            </p>
            <p style={{ animationDelay: "0.45s" }} className="hero-rise mx-auto mt-4 max-w-xl text-sm leading-loose text-muted sm:text-base lg:mx-0">
              {content.brief ?? t("description")}
            </p>
            <div style={{ animationDelay: "0.55s" }} className="hero-rise mt-8 flex justify-center lg:justify-start">
              <Button href="/about" size="lg" className="min-w-44">
                {t("cta")}
              </Button>
            </div>
          </div>

          {/* Media column. On desktop the photo is placed on the frame itself, so this column only
              positions the badge, arrow and clip card over it. On mobile it shows the photo. */}
          <div className="relative order-1 mx-auto w-full max-w-md lg:order-2 lg:max-w-none lg:self-stretch">
            <Image
              src={photo}
              alt={t("doctorImageAlt")}
              width={1312}
              height={1199}
              priority
              sizes="(min-width: 1024px) 1px, (min-width: 640px) 448px, 100vw"
              className="hero-photo hero-photo-in h-auto w-full lg:hidden"
            />

            <HeroFloatingIcons />

            {/* Note with a glowing dot — beside the doctor's collar, on the text side (clear of his face,
                the drawn arrow and the clip card). The English note is longer, so it sits further out. */}
            <div style={{ animationDelay: "0.9s" }} className="hero-pop absolute start-0 top-[36%] flex items-center gap-3 lg:start-[-3%] lg:top-[36%] ltr:lg:start-[-14%] ltr:lg:top-[32%]">
              {/* Floats and sways; a shine sweeps the pill; the dot beats with two radar ripples. */}
              <div className="note-float flex items-center gap-3">
                <p className="note-shine relative overflow-hidden rounded-full bg-navy-800 px-4 py-2 text-xs font-semibold text-white shadow-lg ring-1 ring-inset ring-white/70 sm:px-5 sm:py-2.5 sm:text-sm">
                  {t("badgePain")}
                </p>
                <span aria-hidden="true" className="relative flex h-7 w-7 items-center justify-center">
                  <span className="note-ripple absolute inset-0 rounded-full border-2 border-primary-400" />
                  <span className="note-ripple absolute inset-0 rounded-full border-2 border-primary-400" style={{ animationDelay: "1.2s" }} />
                  <span className="absolute inset-0 rounded-full bg-primary-400/25" />
                  <span className="note-beat relative h-3 w-3 rounded-full bg-primary-400" />
                </span>
              </div>
            </div>

            {/* Hand-drawn arrow from the text toward the clip (desktop only) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 120 110"
              fill="none"
              style={{ "--d": "1.1s" } as React.CSSProperties}
              className="hero-draw absolute start-[2%] top-[34%] hidden w-20 text-primary-500 lg:top-[18%] ltr:-scale-x-100 lg:block"
            >
              <path
                pathLength={1}
                d="M108 6c4 30-14 52-34 48-16-3-14-26 2-26 18 0 18 32-4 50-14 11-34 18-58 22"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path pathLength={1} d="M26 92 12 100l14 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>

            {/* Clip slider card — low on the inline-start side of the media column, toward the text */}
            <div style={{ animationDelay: "0.7s" }} className="hero-rise absolute bottom-[4%] start-[-2%] w-[40%] lg:bottom-[-10%] lg:start-[-4%] lg:w-[36%]">
              <HeroMediaSlider
                slides={heroSlides.map((s) => ({ id: s.id, kind: s.kind, src: s.src, label: pick(s.label, locale) }))}
                labels={{
                  region: t("slider.label"),
                  prev: t("slider.prev"),
                  next: t("slider.next"),
                  position: t.raw("slider.position") as string,
                }}
              />
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
