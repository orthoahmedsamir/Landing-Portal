import { getLocale, getTranslations } from "next-intl/server";
import { getConferences } from "@/content/achievements";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";
import { Swirls } from "../ui/Swirls";
import { ConferencesTabs } from "./ConferencesTabs";

/** "Medical conferences" light mint band (PRD §5.8). Conferences come from Firestore; a card opens its photo gallery. */
export async function ConferencesSection() {
  const [t, locale] = await Promise.all([getTranslations("conferences"), getLocale()]);
  const conferences = await getConferences(locale);
  if (conferences.length === 0) return null;

  return (
    <section aria-labelledby="conferences-title" className="px-2 py-10 sm:px-4 lg:py-14">
      <div className="relative overflow-hidden rounded-[1.75rem] bg-primary-50 py-14 sm:rounded-[var(--radius-frame)] lg:py-20">
        <Swirls className="text-primary-500/[0.06]" />
        <Container className="relative">
          <SectionHeading id="conferences-title" showMark eyebrow={t("eyebrow")} title={t("title")} echo={1} />
          <div data-reveal>
            <ConferencesTabs
              conferences={conferences}
              labels={{
                tabs: { local: t("tabs.local"), international: t("tabs.international") },
                carousel: t("title"),
                prev: t("prev"),
                next: t("next"),
                open: t.raw("gallery.open") as string,
                view: t("gallery.view"),
                gallery: {
                  close: t("gallery.close"),
                  prev: t("gallery.prev"),
                  next: t("gallery.next"),
                  counter: t.raw("gallery.counter") as string,
                  thumbnails: t("gallery.thumbnails"),
                  photoAlt: t.raw("gallery.photoAlt") as string,
                },
              }}
            />
          </div>
        </Container>
      </div>
    </section>
  );
}
