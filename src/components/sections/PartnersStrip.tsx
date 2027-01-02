import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { getClinicPartners } from "@/content/clinics";
import { getPartners, type Partner } from "@/content/home";
import { cn } from "@/lib/cn";
import { Container } from "../ui/Container";
import { AnimatedIcon } from "../ui/AnimatedIcon";

/** "Trusted by hospitals and centres" logo strip (PRD §5.10). Scrolls slowly; pauses on hover; static for reduced motion. */
export async function PartnersStrip() {
  const [t, locale] = await Promise.all([getTranslations("partners"), getLocale()]);
  const clinics = await getClinicPartners(locale);
  // Clinics flagged `slider: true` in Firestore replace the placeholders once any exist.
  const partners: Partner[] = clinics.length
    ? clinics.map((c) => ({ id: c.id, name: c.caption, logo: c.logo, url: c.url ?? undefined }))
    : getPartners(locale);
  if (partners.length === 0) return null;

  // Each copy of the list must be at least as wide as the strip (1200px container ÷ ~248px per card),
  // otherwise the end of the loop shows empty space. Repeat short lists until they fill it.
  const repeats = Math.ceil(MIN_ITEMS_PER_COPY / partners.length);
  const row = Array.from({ length: repeats }, (_, r) => partners.map((p) => ({ p, repeat: r }))).flat();

  return (
    <section aria-labelledby="partners-title" className="py-12 lg:py-16">
      <Container>
        <h2 data-reveal id="partners-title" className="text-center text-lg font-bold text-ink sm:text-xl">
          {t("title")}
        </h2>
        <div data-reveal className="marquee relative mt-8 overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]">
          {/* Same speed whatever the number of cards: ~5s per card. */}
          <div className="marquee-track flex w-max" style={{ animationDuration: `${row.length * 5}s` }}>
            {/* Everything after the first set of partners is decorative, only there to make the loop seamless. */}
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1 || undefined} className="flex shrink-0 gap-6 pe-6">
                {row.map(({ p, repeat }) => {
                  const hidden = copy === 1 || repeat > 0;
                  return (
                    <li key={`${p.id}-${repeat}`} aria-hidden={(copy === 0 && hidden) || undefined}>
                      <PartnerLogo partner={p} hidden={hidden} />
                    </li>
                  );
                })}
              </ul>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

const MIN_ITEMS_PER_COPY = 6;

function PartnerLogo({ partner, hidden }: { partner: Partner; hidden: boolean }) {
  // Logo on top, the name (in the page language) underneath.
  const box =
    "flex h-28 min-w-56 flex-col items-center justify-center gap-2 rounded-2xl border border-black/[0.06] bg-white px-6 transition-colors";
  const content = (
    <>
      {partner.logo ? (
        <Image src={partner.logo} alt="" width={192} height={96} className="h-11 w-auto max-w-36 object-contain" />
      ) : (
        // No logo yet: the animated map pin from the clinic cards, in a mint badge.
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-mint">
          <AnimatedIcon name="location-pin" size={112} className="h-7 w-7" />
        </span>
      )}
      <span className="whitespace-nowrap text-sm font-semibold text-navy-800">{partner.name}</span>
    </>
  );

  return partner.url ? (
    <a
      href={partner.url}
      target="_blank"
      rel="noopener noreferrer"
      tabIndex={hidden ? -1 : undefined}
      className={cn(box, "hover:border-primary-200")}
    >
      {content}
    </a>
  ) : (
    <div className={box}>{content}</div>
  );
}
