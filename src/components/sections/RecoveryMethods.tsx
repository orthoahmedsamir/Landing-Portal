import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { site } from "@/content/site";
import { Container } from "../ui/Container";
import { AnimatedIcon } from "../ui/AnimatedIcon";
import { SparkleIcon } from "../ui/icons";
import { Media } from "../ui/Media";
import { SectionHeading } from "../ui/SectionHeading";

type Method = { key: string; icon: string };

// Inline-start column, then inline-end column (matches the design: physio + medication on the right in Arabic).
// Animated icons: public/images/icons/<icon>.gif + <icon>-still.webp (reduced motion).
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
        <AnimatedIcon name={icon} size={112} className="h-10 w-10" />
      </span>
      <h3 className="mt-4 text-base font-bold text-primary-500 sm:text-lg">{t(`methods.${key}.title`)}</h3>
      <p className="mt-1.5 max-w-[24ch] text-sm font-medium leading-relaxed text-ink">{t(`methods.${key}.text`)}</p>
    </li>
  );

  return (
    <section aria-labelledby="recovery-title" className="overflow-hidden py-16 lg:py-24">
      <Container>
        <SectionHeading id="recovery-title" title={t("title")} titleTone="teal" echo={2} />

        <div className="mt-10 grid items-center gap-10 lg:mt-6 lg:grid-cols-[1fr_1.6fr_1fr] lg:gap-6">
          <ul data-reveal-stagger="start" className="order-2 grid grid-cols-2 gap-8 lg:order-1 lg:grid-cols-1 lg:gap-16">{startColumn.map(item)}</ul>

          {/* Centre image on an arc, with floating notes */}
          {/* Figma: photo rises into the echo heading; thin half-circle arch behind the shoulders */}
          <div data-reveal="zoom" className="relative order-1 mx-auto -mt-14 w-full max-w-sm lg:order-2 lg:-mt-36 lg:max-w-none">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 aspect-[2/1] rounded-t-full border border-b-0 border-primary-400/70"
            />
            <SparkleIcon aria-hidden="true" className="absolute end-[24%] top-[32%] h-5 w-5 text-navy-800" />
            <SparkleIcon aria-hidden="true" className="absolute bottom-[16%] start-[9%] h-6 w-6 text-primary-500" />
            <div className="relative mx-auto aspect-[471/622] w-[68%] overflow-hidden [mask-image:linear-gradient(to_bottom,#000_72%,transparent)]">
              {site.images.recoveryDoctor ? (
                <Image
                  src={site.images.recoveryDoctor}
                  alt={t("imageAlt")}
                  fill
                  sizes="(min-width: 1024px) 420px, 70vw"
                  className="object-cover object-top"
                />
              ) : (
                <Media src={null} alt={t("imageAlt")} className="h-full w-full rounded-t-full" />
              )}
            </div>
            {/* Notes: flat grey pills, the ringed dot facing the photo */}
            <p className="animate-float absolute start-0 top-[31%] flex items-center gap-2 rounded-full bg-[#ececec] py-1 pe-1 ps-3 text-xs font-bold text-ink sm:text-sm">
              {t("noteStep")}
              <NoteDot />
            </p>
            <p
              className="animate-float absolute bottom-[7%] end-0 flex items-center gap-2 rounded-full bg-[#ececec] py-1 pe-3 ps-1 text-xs font-bold text-ink sm:text-sm"
              style={{ animationDelay: "1.5s" }}
            >
              <NoteDot />
              {t("noteStart")}
            </p>
          </div>

          <ul data-reveal-stagger="end" className="order-3 grid grid-cols-2 gap-8 lg:grid-cols-1 lg:gap-16">{endColumn.map(item)}</ul>
        </div>
      </Container>
    </section>
  );
}

function NoteDot() {
  return (
    <span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-100">
      <span className="h-3 w-3 rounded-full bg-primary-500 ring-2 ring-white" />
    </span>
  );
}
