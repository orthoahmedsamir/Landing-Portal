import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { getPlatformRatings } from "@/content/platform-ratings";
import { cn } from "@/lib/cn";
import { StarIcon } from "../ui/icons";

/** Stars filled to `rate` (0–5), half/partial stars included. */
function Stars({ rate, label }: { rate: number; label: string }) {
  return (
    <span className="flex gap-0.5" role="img" aria-label={label}>
      {Array.from({ length: 5 }, (_, i) => {
        const fill = Math.max(0, Math.min(1, rate - i));
        return (
          <span key={i} className="relative h-6 w-6">
            <StarIcon className="absolute inset-0 h-6 w-6 text-slate-200" />
            {fill > 0 && (
              // Clip from the reading-start side so a half star fills the correct half in RTL too.
              <span className="absolute inset-y-0 start-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
                <StarIcon className="h-6 w-6 text-amber-400" />
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}

const GoogleWordmark = () => (
  <span dir="ltr" aria-hidden="true" className="font-[Arial,Helvetica,sans-serif] text-[28px] leading-none tracking-tight">
    <span className="text-[#4285F4]">G</span>
    <span className="text-[#EA4335]">o</span>
    <span className="text-[#FBBC05]">o</span>
    <span className="text-[#4285F4]">g</span>
    <span className="text-[#34A853]">l</span>
    <span className="text-[#EA4335]">e</span>
  </span>
);

function RatingBadge({
  logo,
  logoLabel,
  rate,
  starsLabel,
  headline,
  source,
  divider,
  link,
  linkLabel,
}: {
  link: string | null;
  linkLabel: string;
  logo: ReactNode;
  logoLabel: string;
  rate: number;
  starsLabel: string;
  headline: string;
  source: string;
  divider?: boolean;
}) {
  const body = (
    <>
      <span role="img" aria-label={logoLabel} className="flex w-24 shrink-0 justify-center">
        {logo}
      </span>
      <span className={cn("flex flex-col gap-1", divider && "border-s border-slate-100 ps-5")}>
        <Stars rate={rate} label={starsLabel} />
        <span className="text-lg font-semibold text-navy-900">{headline}</span>
        <span className="text-sm text-slate-400">{source}</span>
      </span>
    </>
  );
  const card = "flex h-full items-center gap-5 rounded-2xl border border-slate-100 bg-white px-6 py-5 shadow-sm";

  return (
    <li>
      {link ? (
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          title={linkLabel}
          className={cn(
            card,
            "transition-[box-shadow,translate] hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2 focus-visible:outline-none motion-reduce:transition-none",
          )}
        >
          {body}
        </a>
      ) : (
        <div className={card}>{body}</div>
      )}
    </li>
  );
}

/** Overall Vezeeta / Google ratings (Firestore content/ratings), shown above the testimonials. */
export async function PlatformRatings({ className }: { className?: string }) {
  const [{ google, vezeeta }, t, locale] = await Promise.all([
    getPlatformRatings(),
    getTranslations("testimonials.platforms"),
    getLocale(),
  ]);
  if (!google && !vezeeta) return null;
  const fmt = (n: number) => new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en").format(n);
  const stars = (rate: number) => t("stars", { rate: fmt(rate), max: fmt(5) });

  return (
    <ul className={cn("mx-auto grid max-w-[760px] gap-5 sm:grid-cols-2", className)}>
      {vezeeta && (
        <RatingBadge
          logo={<Image src="/images/icons/vezeeta.webp" alt="" width={48} height={48} className="h-12 w-12" />}
          logoLabel={t("vezeetaName")}
          rate={vezeeta.rate}
          starsLabel={stars(vezeeta.rate)}
          headline={
            vezeeta.users ? t("reviewsCount", { users: fmt(vezeeta.users) }) : t("rating", { rate: fmt(vezeeta.rate), max: fmt(5) })
          }
          source={t("vezeetaSource")}
          link={vezeeta.link}
          linkLabel={t("vezeetaLink")}
        />
      )}
      {google && (
        <RatingBadge
          logo={<GoogleWordmark />}
          logoLabel={t("googleName")}
          rate={google.rate}
          starsLabel={stars(google.rate)}
          headline={t("rating", { rate: fmt(google.rate), max: fmt(5) })}
          source={t("googleSource")}
          link={google.link}
          linkLabel={t("googleLink")}
          divider
        />
      )}
    </ul>
  );
}
