import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { getHeroContent } from "@/content/hero";
import { heroSlides, site } from "@/content/site";
import { pick } from "@/content/types";
import { Header } from "../layout/Header";
import { Button } from "../ui/Button";
import { Container } from "../ui/Container";
import { ArrowIcon, SparkleIcon } from "../ui/icons";
import { Swirls } from "../ui/Swirls";
import { HeroMediaSlider } from "./HeroMediaSlider";

/**
 * Home hero (PRD §5.1). Bottom padding leaves room for <WhyChooseUs variant="overlap">,
 * which is pulled up over the frame's bottom edge.
 */
export async function HomeHero() {
  const [t, locale] = await Promise.all([getTranslations("hero"), getLocale()]);
  // Text from Firestore (collection "content"); messages/*.json fill any missing field.
  const content = await getHeroContent(locale);

  return (
    <section className="px-2 pt-2 sm:px-4 sm:pt-4">
      <div className="hero-frame relative overflow-hidden rounded-[1.75rem] text-ink sm:rounded-[var(--radius-frame)]">
        <Swirls className="text-primary-500/[0.07]" />
        <Header />

        {/* Figma: column of small decorative dots at the hero's inline-start edge */}
        <div aria-hidden="true" className="absolute start-5 top-1/2 hidden -translate-y-1/2 grid-cols-3 gap-2.5 lg:grid">
          {Array.from({ length: 18 }, (_, i) => (
            <span key={i} className="h-1.5 w-1.5 rounded-full bg-primary-500/30" />
          ))}
        </div>

        <Container className="relative grid items-center gap-8 pb-36 pt-2 sm:pb-40 lg:grid-cols-[1fr_1.05fr] lg:gap-4 lg:pb-60 lg:pt-6">
          {/* Text — first in DOM so it sits on the inline-start side (right in AR, left in EN) */}
          <div className="relative z-10 order-2 text-center lg:order-1 lg:text-start">
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-medium text-primary-600 ring-1 ring-inset ring-primary-500/30 sm:text-sm">
              <SparkleIcon className="h-3 w-3" />
              {content.slogan ?? t("eyebrow")}
            </p>
            <h1 className="mt-5 text-[1.85rem] font-bold leading-[1.45] sm:text-4xl lg:text-[3rem] lg:leading-[1.4] ltr:lg:text-[2.6rem] ltr:lg:leading-[1.25]">
              {content.title ?? t("title")}
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base font-semibold leading-relaxed text-primary-600 sm:text-lg lg:mx-0">
              {content.subtitle ?? t("lead")}
            </p>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-loose text-muted sm:text-base lg:mx-0">
              {content.brief ?? t("description")}
            </p>
            <div className="mt-8 flex justify-center lg:justify-start">
              <Button href="/about" size="lg" className="min-w-44">
                {t("cta")}
                <ArrowIcon className="h-4 w-4 ltr:-scale-x-100" />
              </Button>
            </div>
          </div>

          {/* Media. On desktop it is pulled 2rem past the frame's bottom edge (pb-60 + 2rem), so only the podium's
              dark base is clipped and the AAOS band stays above the Why-us card. On mobile the photo fades out at the bottom. */}
          <div className="relative order-1 mx-auto w-full max-w-sm sm:max-w-md lg:order-2 lg:-mb-[17rem] lg:max-w-none lg:self-end">
            {/* Teal arch behind the cut-out photo, so the doctor stands out on the light frame */}
            <div
              aria-hidden="true"
              className="absolute inset-x-[6%] bottom-0 top-[12%] rounded-t-full lg:inset-x-[4%] bg-gradient-to-b from-primary-400 via-primary-500 to-primary-600 [mask-image:linear-gradient(to_bottom,#000_75%,transparent)] lg:[mask-image:none]"
            />
            <div aria-hidden="true" className="absolute inset-x-[15%] bottom-[10%] top-[15%] rounded-full bg-white/25 blur-3xl" />
            <Image
              src={pick(site.images.heroDoctor, locale)}
              alt={t("doctorImageAlt")}
              width={1138}
              height={1382}
              priority
              sizes="(min-width: 1024px) 620px, (min-width: 640px) 450px, 384px"
              className="hero-cutout relative mx-auto h-auto w-full max-w-none [mask-image:linear-gradient(to_bottom,#000_86%,transparent)] lg:-ms-[2.5%] lg:w-[105%] lg:[mask-image:none]"
            />

            {/* Outlined note with a glowing dot — inline-end side, beside the head */}
            <div className="absolute end-0 top-[38%] flex items-center gap-3 lg:end-[2%] lg:top-[24%]">
              <p className="rounded-full bg-navy-800 px-4 py-2 text-xs font-semibold text-white shadow-lg ring-1 ring-inset ring-white/70 sm:px-5 sm:py-2.5 sm:text-sm">
                {t("badgePain")}
              </p>
              <span aria-hidden="true" className="relative flex h-7 w-7 items-center justify-center">
                <span className="absolute inset-0 animate-ping rounded-full bg-primary-400/30 motion-reduce:animate-none" />
                <span className="absolute inset-0 rounded-full bg-primary-400/25" />
                <span className="relative h-3 w-3 rounded-full bg-primary-400" />
              </span>
            </div>

            {/* Hand-drawn arrow from the text toward the clip (desktop only) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 120 110"
              fill="none"
              className="absolute start-[2%] top-[26%] hidden w-20 text-primary-500 ltr:-scale-x-100 lg:block"
            >
              <path
                d="M108 6c4 30-14 52-34 48-16-3-14-26 2-26 18 0 18 32-4 50-14 11-34 18-58 22"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path d="M26 92 12 100l14 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>

            {/* Clip slider card — overlaps toward the text on desktop, sits low on mobile */}
            <div className="absolute bottom-[36%] start-[-2%] w-[48%] lg:bottom-[40%] lg:start-[-4%] lg:w-[50%]">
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
