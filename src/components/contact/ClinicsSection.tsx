import { getLocale, getTranslations } from "next-intl/server";
import { clinics, type Clinic } from "@/content/site";
import { pick } from "@/content/types";
import { CalendarIcon, MapPinIcon } from "../ui/icons";
import { DesignIcon } from "../ui/DesignIcon";
import { NotchedCard } from "../ui/NotchedCard";
import { SectionHeading } from "../ui/SectionHeading";

/** "We welcome you at our clinics" heading + clinic cards (PRD §5.13). */
export async function ClinicsSection({ showEyebrow = true }: { showEyebrow?: boolean }) {
  const [t, locale] = await Promise.all([getTranslations("clinics"), getLocale()]);

  return (
    <div>
      <SectionHeading
        id="clinics-title"
        showMark={showEyebrow}
        eyebrow={showEyebrow ? t("eyebrow") : undefined}
        title={t("title")}
        echo={1}
      />
      <ul className="mx-auto mt-10 grid max-w-[900px] gap-5 sm:grid-cols-2 lg:gap-8">
        {clinics.map((c) => (
          <li key={c.id}>
            <ClinicCard clinic={c} locale={locale} mapLabel={t("openMap", { name: pick(c.name, locale) })} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function ClinicCard({ clinic, locale, mapLabel }: { clinic: Clinic; locale: string; mapLabel: string }) {
  return (
    <NotchedCard href={clinic.mapUrl} external label={mapLabel} surfaceClassName="p-5 pb-6">
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white shadow-sm">
          <DesignIcon name="location-pin" className="h-7 w-7" />
        </span>
        <h3 className="text-base font-bold text-ink sm:text-lg">{pick(clinic.name, locale)}</h3>
      </div>
      <hr className="my-4 border-primary-200/70" />
      <ul className="space-y-2.5 ps-12 text-sm text-ink/80">
        <li className="flex items-start gap-2">
          <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary-500" />
          {pick(clinic.address, locale)}
        </li>
        <li className="flex items-start gap-2">
          <CalendarIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary-500" />
          {pick(clinic.hours, locale)}
        </li>
      </ul>
    </NotchedCard>
  );
}
