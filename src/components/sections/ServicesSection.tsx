import { getLocale, getTranslations } from "next-intl/server";
import { listServices } from "@/content/services-firestore";
import { ServiceCard } from "../cards/ServiceCard";
import { Band } from "../ui/Band";
import { Button } from "../ui/Button";
import { CardGrid } from "../ui/CardGrid";
import { SectionHeading } from "../ui/SectionHeading";

/** Home "Services offered" band: heading + featured services + "view more" (PRD §5.6). */
export async function ServicesSection() {
  const [t, locale] = await Promise.all([getTranslations("services.section"), getLocale()]);
  const services = await listServices(locale, { home: true });

  return (
    <Band labelledBy="services-title">
      <SectionHeading id="services-title" showMark eyebrow={t("eyebrow")} title={t("title")} echo={1} />
      <CardGrid className="mt-10">
        {services.map((s) => (
          <li key={s.slug}>
            <ServiceCard service={s} tone="white" />
          </li>
        ))}
      </CardGrid>
      <div className="mt-10 flex justify-center">
        <Button href="/services">{t("viewAll")}</Button>
      </div>
    </Band>
  );
}
