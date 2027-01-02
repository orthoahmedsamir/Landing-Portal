import { getLocale, getTranslations } from "next-intl/server";
import { getFeatures } from "@/content/features";
import { cn } from "@/lib/cn";
import { Band } from "../ui/Band";
import { Container } from "../ui/Container";
import { AnimatedIcon } from "../ui/AnimatedIcon";
import { SectionHeading } from "../ui/SectionHeading";

// Animated icons: public/images/icons/<icon>.gif + <icon>-still.webp (reduced motion).
// Fallback cards (messages/*.json) when Firestore content/feature is empty; icons go by position.
const fallbackItems = [
  { key: "expertise", icon: "why-expertise" },
  { key: "technology", icon: "why-technology" },
  { key: "care", icon: "why-care" },
  { key: "personal", icon: "why-personal" },
] as const;

type Props = {
  /**
   * `overlap` — card pulled up over the HomeHero bottom edge (Home).
   * `band`    — mint band with swirls and echo heading (About page).
   */
  variant?: "overlap" | "band";
};

/** "Why choose us" (PRD §5.4). */
export async function WhyChooseUs({ variant = "overlap" }: Props) {
  const locale = await getLocale();
  const [t, features] = await Promise.all([getTranslations("whyUs"), getFeatures(locale)]);
  const cards =
    features.length > 0
      ? features.map((f, i) => ({ id: `feature-${i}`, icon: fallbackItems[i % fallbackItems.length].icon, title: f.title, text: f.brief }))
      : fallbackItems.map(({ key, icon }) => ({ id: key, icon, title: t(`items.${key}.title`), text: t(`items.${key}.text`) }));

  const grid = (
    <ul data-reveal-stagger className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:mt-10 lg:grid-cols-4">
      {cards.map(({ id, icon, title, text }) => (
        <FeatureCard
          key={id}
          icon={icon}
          title={title}
          text={text}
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
    <section className="relative z-10 -mt-28 sm:-mt-32 lg:-mt-24" aria-labelledby="why-us-title">
      <Container>
        {/* Figma: pale-mint card on a crumpled-paper texture, overlapping the hero */}
        <div className="relative overflow-hidden rounded-[1.75rem] bg-[#e6f2f0] p-5 shadow-[var(--shadow-soft)] ring-1 ring-white sm:p-8 lg:p-10">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[url('/images/textures/paper.webp')] bg-cover bg-center opacity-60 mix-blend-multiply"
          />
          <div data-reveal className="relative text-center">
            <h2 id="why-us-title" className="text-xl font-bold text-ink sm:text-2xl lg:text-3xl">
              {t("title")}
            </h2>
            <p className="mt-2 text-sm text-muted sm:text-base">{t("subtitle")}</p>
          </div>
          <div className="relative">{grid}</div>
        </div>
      </Container>
    </section>
  );
}

function FeatureCard({
  icon,
  title,
  text,
  elevated,
}: {
  icon: string;
  title: string;
  text: string;
  elevated?: boolean;
}) {
  return (
    <li
      className={cn(
        "group flex flex-col items-center rounded-2xl bg-white p-4 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-soft)] sm:p-6",
        elevated ? "" : "ring-1 ring-inset ring-white",
      )}
    >
      <AnimatedIcon name={icon} size={112} className="h-12 w-12 transition-transform duration-300 group-hover:scale-110 sm:h-14 sm:w-14" />
      {/* Figma (About page): thin divider between the icon and the title */}
      {elevated && <hr aria-hidden="true" className="mt-4 w-4/5 border-primary-100" />}
      <h3 className="mt-3 text-sm font-bold text-ink sm:mt-4 sm:text-base">{title}</h3>
      <p className="mt-1.5 text-xs leading-relaxed text-muted sm:text-sm">{text}</p>
    </li>
  );
}
