import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { getPartners, type Partner } from "@/content/home";
import { cn } from "@/lib/cn";
import { Container } from "../ui/Container";
import { ShieldCheckIcon } from "../ui/icons";

/** "Trusted by hospitals and centres" logo strip (PRD §5.10). Scrolls slowly; pauses on hover; static for reduced motion. */
export async function PartnersStrip() {
  const [t, locale] = await Promise.all([getTranslations("partners"), getLocale()]);
  const partners = getPartners(locale);
  if (partners.length === 0) return null;

  return (
    <section aria-labelledby="partners-title" className="py-12 lg:py-16">
      <Container>
        <h2 id="partners-title" className="text-center text-lg font-bold text-ink sm:text-xl">
          {t("title")}
        </h2>
        <div className="marquee relative mt-8 overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]">
          <div className="marquee-track flex w-max">
            {/* Second copy is decorative, only there to make the loop seamless. */}
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1 || undefined} className="flex shrink-0 gap-4 pe-4">
                {partners.map((p) => (
                  <li key={p.id}>
                    <PartnerLogo partner={p} hidden={copy === 1} />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

function PartnerLogo({ partner, hidden }: { partner: Partner; hidden: boolean }) {
  const box = "flex h-14 min-w-36 items-center justify-center gap-2 rounded-xl bg-white px-5 shadow-sm ring-1 ring-black/5";
  const content = partner.logo ? (
    <Image src={partner.logo} alt={partner.name} width={120} height={36} className="h-8 w-auto object-contain" />
  ) : (
    // Placeholder until real logos arrive.
    <>
      <ShieldCheckIcon className="h-5 w-5 text-primary-500" />
      <span className="text-sm font-semibold text-navy-800">{partner.name}</span>
    </>
  );

  return partner.url ? (
    <a href={partner.url} target="_blank" rel="noopener noreferrer" tabIndex={hidden ? -1 : undefined} className={cn(box, "hover:ring-primary-200")}>
      {content}
    </a>
  ) : (
    <div className={box}>{content}</div>
  );
}
