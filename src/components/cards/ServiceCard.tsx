import type { ServiceSummary } from "@/content/services";
import { Media } from "../ui/Media";
import { NotchedCard } from "../ui/NotchedCard";

/** Service card (PRD §5.6): image · title · divider · short description · arrow. */
export function ServiceCard({ service, tone = "mint" }: { service: ServiceSummary; tone?: "mint" | "white" }) {
  return (
    <NotchedCard href={`/services/${service.slug}`} label={service.title} tone={tone}>
      {/* Photo — same hover treatment as the achievements cards: slow zoom + dark veil. */}
      <div className="relative overflow-hidden rounded-2xl">
        <Media
          src={service.image}
          alt={service.title}
          sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
          className="aspect-[4/3] transition-transform duration-700 ease-out group-focus-within:scale-105 group-hover:scale-105 motion-reduce:transform-none"
        />
        <span
          aria-hidden
          className="absolute inset-0 bg-navy-900/45 opacity-0 transition-opacity duration-300 group-focus-within:opacity-100 group-hover:opacity-100"
        />
      </div>
      <div className="px-3 pt-5 text-center">
        <h3 className="text-base font-bold text-ink sm:text-lg">{service.title}</h3>
        <hr className="mx-auto my-4 w-4/5 border-primary-200/70" />
        <p className="mx-auto line-clamp-3 max-w-[30ch] px-6 text-sm leading-relaxed text-muted">{service.excerpt}</p>
      </div>
    </NotchedCard>
  );
}
