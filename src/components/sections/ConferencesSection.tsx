import { getLocale, getTranslations } from "next-intl/server";
import { getConferences } from "@/content/home";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";
import { Swirls } from "../ui/Swirls";
import { ConferencesTabs } from "./ConferencesTabs";

/** "Medical conferences" dark band (PRD §5.8). */
export async function ConferencesSection() {
  const [t, locale] = await Promise.all([getTranslations("conferences"), getLocale()]);
  const conferences = getConferences(locale);
  if (conferences.length === 0) return null;

  return (
    <section aria-labelledby="conferences-title" className="px-2 py-10 sm:px-4 lg:py-14">
      <div className="relative overflow-hidden rounded-[1.75rem] bg-navy-800 py-14 sm:rounded-[var(--radius-frame)] lg:py-20">
        <Swirls className="text-white/[0.03]" />
        <Container className="relative">
          <SectionHeading id="conferences-title" tone="dark" showMark eyebrow={t("eyebrow")} title={t("title")} echo={1} />
          <ConferencesTabs
            conferences={conferences}
            labels={{
              tabs: { local: t("tabs.local"), international: t("tabs.international") },
              carousel: t("title"),
              prev: t("prev"),
              next: t("next"),
            }}
          />
        </Container>
      </div>
    </section>
  );
}
