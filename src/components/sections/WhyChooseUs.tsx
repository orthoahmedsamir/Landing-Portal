import { getTranslations } from "next-intl/server";
import type { ComponentType, SVGProps } from "react";
import { cn } from "@/lib/cn";
import { Container } from "../ui/Container";
import { MonitorPulseIcon, ShieldCheckIcon, StethoscopeIcon, UserHeartIcon } from "../ui/icons";
import { Band } from "../ui/Band";
import { SectionHeading } from "../ui/SectionHeading";

const items: { key: string; Icon: ComponentType<SVGProps<SVGSVGElement>> }[] = [
  { key: "expertise", Icon: StethoscopeIcon },
  { key: "technology", Icon: MonitorPulseIcon },
  { key: "care", Icon: ShieldCheckIcon },
  { key: "personal", Icon: UserHeartIcon },
];

type Props = {
  /**
   * `overlap` — white card pulled up over the HomeHero bottom edge (Home).
   * `band`    — mint band with swirls and echo heading (About page).
   */
  variant?: "overlap" | "band";
};

/** "Why choose us" (PRD §5.4). */
export async function WhyChooseUs({ variant = "overlap" }: Props) {
  const t = await getTranslations("whyUs");

  const grid = (
    <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:mt-10 lg:grid-cols-4">
      {items.map(({ key, Icon }) => (
        <FeatureCard
          key={key}
          Icon={Icon}
          title={t(`items.${key}.title`)}
          text={t(`items.${key}.text`)}
          elevated={variant === "band"}
        />
      ))}
    </ul>
  );

  if (variant === "band") {
    return (
      <Band labelledBy="why-us-title">
        <SectionHeading
          id="why-us-title"
          showMark
          eyebrow={t("eyebrow")}
          title={t("title")}
          echo={1}
          subtitle={t("subtitle")}
        />
        {grid}
      </Band>
    );
  }

  return (
    <section className="relative z-10 -mt-28 sm:-mt-32 lg:-mt-36" aria-labelledby="why-us-title">
      <Container>
        <div className="rounded-[1.75rem] bg-white p-5 shadow-[var(--shadow-soft)] ring-1 ring-black/5 sm:p-8 lg:p-10">
          <div className="text-center">
            <h2 id="why-us-title" className="text-xl font-bold text-ink sm:text-2xl lg:text-3xl">
              {t("title")}
            </h2>
            <p className="mt-2 text-sm text-muted sm:text-base">{t("subtitle")}</p>
          </div>
          {grid}
        </div>
      </Container>
    </section>
  );
}

function FeatureCard({
  Icon,
  title,
  text,
  elevated,
}: {
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  title: string;
  text: string;
  elevated?: boolean;
}) {
  return (
    <li
      className={cn(
        "group flex flex-col items-center rounded-2xl p-4 text-center transition-all duration-300 hover:-translate-y-1 sm:p-6",
        elevated
          ? "bg-white shadow-sm hover:shadow-[var(--shadow-soft)]"
          : "bg-primary-50/60 ring-1 ring-inset ring-primary-100 hover:bg-white hover:shadow-[var(--shadow-soft)]",
      )}
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-mint text-primary-600 transition-colors group-hover:bg-primary-500 group-hover:text-white sm:h-14 sm:w-14">
        <Icon className="h-6 w-6 sm:h-7 sm:w-7" />
      </span>
      <h3 className="mt-3 text-sm font-bold text-ink sm:mt-4 sm:text-base">{title}</h3>
      <p className="mt-1.5 text-xs leading-relaxed text-muted sm:text-sm">{text}</p>
    </li>
  );
}
