import { getLocale, getTranslations } from "next-intl/server";
import { site } from "@/content/site";
import { pick } from "@/content/types";
import { cn } from "@/lib/cn";
import { Container } from "../ui/Container";
import { CheckIcon } from "../ui/icons";
import { Media } from "../ui/Media";

const points = ["diagnostics", "team", "rehab"] as const;

/** Teal doctor bio card (PRD §5.17, About page): text + checklist beside the doctor's banner. */
export async function DoctorBio() {
  const [t, locale] = await Promise.all([getTranslations("about.bio"), getLocale()]);

  return (
    <section aria-labelledby="doctor-bio-title" className="px-2 py-10 sm:px-4 lg:py-14">
      <Container>
        <div className="grid items-center gap-8 band-teal rounded-[1.75rem] p-5 text-white sm:p-8 lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:rounded-[var(--radius-frame)] lg:p-10">
          {/* Text — inline-start (right in Arabic), after the image on mobile */}
          <div className="order-2 lg:order-1">
            <h2 id="doctor-bio-title" className="text-xl font-bold leading-relaxed sm:text-2xl">
              {t("title")}
            </h2>
            <p className="mt-4 text-sm leading-loose text-white/85 sm:text-[15px]">{t("text")}</p>
            <ul className="mt-6 space-y-3">
              {points.map((key) => (
                <li key={key} className="flex items-start gap-3 text-sm text-white sm:text-[15px]">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-primary-600">
                    <CheckIcon className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </span>
                  {t(`points.${key}`)}
                </li>
              ))}
            </ul>
          </div>

          <Media
            src={pick(site.images.doctorBio, locale)}
            alt={t("imageAlt")}
            sizes="(min-width: 1024px) 500px, 100vw"
            // Frame matches each language's image so nothing is cropped.
            className={cn(locale === "en" ? "aspect-[1609/977]" : "aspect-[1672/941]", "order-1 rounded-2xl lg:order-2")}
          />
        </div>
      </Container>
    </section>
  );
}
