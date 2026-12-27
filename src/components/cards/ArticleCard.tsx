import type { ArticleSummary } from "@/content/articles";
import { Media } from "../ui/Media";
import { NotchedCard } from "../ui/NotchedCard";

/** Article card (PRD §5.11): image · title · 3-line excerpt · arrow. */
export function ArticleCard({ article, tone = "mint" }: { article: ArticleSummary; tone?: "mint" | "white" }) {
  return (
    <NotchedCard href={article.href} external={article.external} label={article.title} tone={tone}>
      <Media
        src={article.coverImage}
        alt={article.title}
        sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
        className="aspect-[3/2] rounded-2xl"
      />
      {/* pe-12 keeps the last excerpt line clear of the corner notch */}
      <div className="px-2 pe-12 pt-4">
        <h3 className="text-base font-bold leading-snug text-ink sm:text-lg">{article.title}</h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{article.excerpt}</p>
      </div>
    </NotchedCard>
  );
}
