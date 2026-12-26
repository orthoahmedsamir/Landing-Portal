import { Fragment } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { getClinics, type ClinicView } from "@/content/clinics";
import { Carousel } from "../ui/Carousel";
import { AnimatedIcon } from "../ui/AnimatedIcon";
import { CalendarIcon, MapPinIcon, PhoneIcon } from "../ui/icons";
import { NotchedCard } from "../ui/NotchedCard";
import { SectionHeading } from "../ui/SectionHeading";

/** "We welcome you at our clinics" heading + clinic cards (PRD §5.13). Data: Firestore "clinic-info". */
export async function ClinicsSection({ showEyebrow = true }: { showEyebrow?: boolean }) {
  const [t, locale] = await Promise.all([getTranslations("clinics"), getLocale()]);
  const clinics = await getClinics(locale);
  if (clinics.length === 0) return null;

  return (
    <div>
      <SectionHeading
        id="clinics-title"
        showMark={showEyebrow}
        eyebrow={showEyebrow ? t("eyebrow") : undefined}
        title={t("title")}
        echo={1}
      />
      {/* Slider: two clinics visible on tablet/desktop, one on phones; arrows appear when there are more. */}
      <Carousel
        className="mx-auto mt-10 max-w-[900px]"
        label={t("title")}
        prevLabel={t("prev")}
        nextLabel={t("next")}
        itemClassName="w-full sm:w-[calc((100%-1.5rem)/2)]"
        autoPlay={5000}
      >
        {clinics.map((c) => (
          <ClinicCard key={c.id} clinic={c} mapLabel={t("openMap", { name: c.name })} />
        ))}
      </Carousel>
    </div>
  );
}

function ClinicCard({ clinic, mapLabel }: { clinic: ClinicView; mapLabel: string }) {
  // No map link stored → search the clinic by name and address.
  const mapUrl =
    clinic.mapUrl ??
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([clinic.name, clinic.address].filter(Boolean).join(" "))}`;

  return (
    <NotchedCard href={mapUrl} external label={mapLabel} surfaceClassName="p-5 pb-6">
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white shadow-sm">
          <AnimatedIcon name="location-pin" size={112} className="h-7 w-7" />
        </span>
        <h3 className="text-base font-bold leading-snug text-ink sm:text-lg">{clinic.name}</h3>
      </div>
      <hr className="my-4 border-primary-200/70" />
      {/* Only the last line sits beside the corner arrow, so only it needs pe-12; the address gets the full width. */}
      <ul className="space-y-2.5 text-sm leading-relaxed text-ink/80 [&>li:last-child]:pe-12">
        {clinic.address && (
          <li className="flex items-start gap-2">
            <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary-500" />
            {clinic.address}
          </li>
        )}
        {clinic.appointments.map((line) => (
          <li key={line} className="flex items-start gap-2">
            <CalendarIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary-500" />
            {line}
          </li>
        ))}
        {clinic.phones.length > 0 && (
          <li className="flex items-start gap-2">
            <PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary-500" />
            <span className="flex flex-wrap gap-x-3 gap-y-1">
              {clinic.phones.map((p, i) => (
                <Fragment key={p.href}>
                  {i > 0 && (
                    <span aria-hidden="true" className="text-ink/40">
                      -
                    </span>
                  )}
                  {/* pointer-events-auto: tappable even though the card body passes clicks to the map link */}
                  <a href={p.href} dir="ltr" className="pointer-events-auto font-semibold text-ink hover:text-primary-600">
                    {p.display}
                  </a>
                </Fragment>
              ))}
            </span>
          </li>
        )}
      </ul>
    </NotchedCard>
  );
}
