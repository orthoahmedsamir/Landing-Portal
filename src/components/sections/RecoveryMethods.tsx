import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { site } from "@/content/site";
import { Container } from "../ui/Container";
import { DesignIcon } from "../ui/DesignIcon";
import { HeartPulseIcon, SparkleIcon } from "../ui/icons";
import { Media } from "../ui/Media";
import { SectionHeading } from "../ui/SectionHeading";

type Method = { key: string; icon: string };

// Inline-start column, then inline-end column (matches the design: physio + medication on the right in Arabic).
// Icons exported from Figma ("tractor 1…4" layers).
const startColumn: Method[] = [
  { key: "physio", icon: "recovery-physio" },
  { key: "medication", icon: "recovery-medication" },
];
const endColumn: Method[] = [
  { key: "rest", icon: "recovery-rest" },
  { key: "surgery", icon: "recovery-surgery" },
];

/** "Ways to recover from injury" (PRD §5.7). */
export async function RecoveryMethods() {
  const t = await getTranslations("recovery");

  const item = ({ key, icon }: Method) => (
    <li key={key} className="flex flex-col items-center text-center">
      <span className="flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full bg-white ring-1 ring-primary-300">
        <DesignIcon name={icon} className="h-10 w-10" />
      </span>
      <h3 className="mt-4 text-base font-bold text-primary-500 sm:text-lg">{t(`methods.${key}.title`)}</h3>
      <p className="mt-1.5 max-w-[24ch] text-sm font-medium leading-relaxed text-ink">{t(`methods.${key}.text`)}</p>
    </li>
  );

  return (
    <section aria-labelledby="recovery-title" className="overflow-hidden py-16 lg:py-24">
      <Container>
        <SectionHeading id="recovery-title" title={t("title")} titleTone="teal" echo={2} />

        <div className="mt-10 grid items-center gap-10 lg:mt-6 lg:grid-cols-[1fr_1.3fr_1fr] lg:gap-6">
          <ul className="order-2 grid grid-cols-2 gap-8 lg:order-1 lg:grid-cols-1 lg:gap-16">{startColumn.map(item)}</ul>

          {/* Centre image on an arc, with floating notes */}
          <div className="relative order-1 mx-auto w-full max-w-sm lg:order-2 lg:max-w-none">
            <div aria-hidden="true" className="absolute inset-x-[4%] bottom-0 top-[18%] rounded-t-full border-2 border-b-0 border-primary-200" />
            <SparkleIcon aria-hidden="true" className="absolute start-[2%] top-[38%] h-5 w-5 text-navy-800" />
            <SparkleIcon aria-hidden="true" className="absolute bottom-[14%] end-[6%] h-6 w-6 text-primary-500" />
            {/* Figma: tall cut-out photo cropped to the upper body and faded into the page at the bottom */}
            <div className="relative mx-auto aspect-[471/622] w-[78%] overflow-hidden [mask-image:linear-gradient(to_bottom,#000_80%,transparent)]">
              {site.images.recoveryDoctor ? (
                <Image
                  src={site.images.recoveryDoctor}
                  alt={t("imageAlt")}
                  fill
                  sizes="(min-width: 1024px) 440px, 80vw"
                  className="object-cover object-top"
                />
              ) : (
                <Media src={null} alt={t("imageAlt")} className="h-full w-full rounded-t-full" />
              )}
            </div>
            <p className="animate-float absolute end-0 top-[24%] flex items-center gap-2 rounded-full bg-white px-3 py-2 text-xs font-medium text-ink shadow-lg ring-1 ring-black/5 sm:text-sm">
              <span className="h-2.5 w-2.5 rounded-full bg-primary-500 ring-4 ring-primary-100" />
              {t("noteStep")}
            </p>
            <p
              className="animate-float absolute bottom-[10%] start-0 flex items-center gap-2 rounded-full bg-white px-3 py-2 text-xs font-medium text-ink shadow-lg ring-1 ring-black/5 sm:text-sm"
              style={{ animationDelay: "1.5s" }}
            >
              <HeartPulseIcon className="h-4 w-4 text-primary-500" />
              {t("noteStart")}
            </p>
          </div>

          <ul className="order-3 grid grid-cols-2 gap-8 lg:grid-cols-1 lg:gap-16">{endColumn.map(item)}</ul>
        </div>
      </Container>
    </section>
  );
}
