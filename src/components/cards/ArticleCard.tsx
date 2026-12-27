import type { ArticleSummary } from "@/content/articles";
import { PlayBadge, PostCover } from "../content/PostCover";
import { Media } from "../ui/Media";
import { NotchedCard } from "../ui/NotchedCard";

/** Article card (PRD §5.11): image · title · 3-line excerpt · arrow. Video posts get a play badge. */
const sizes = "(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw";

export function ArticleCard({ article, tone = "mint" }: { article: ArticleSummary; tone?: "mint" | "white" }) {
  return (
    <NotchedCard href={article.href} label={article.title} tone={tone}>
      <div className="relative">
        {/* Facebook posts (they have a type) come in any shape — show the whole image, not a crop. */}
        {article.type && article.coverImage ? (
          <PostCover src={article.coverImage} alt={article.title} sizes={sizes} className="aspect-[3/2] rounded-2xl" />
        ) : (
          <Media src={article.coverImage} alt={article.title} sizes={sizes} className="aspect-[3/2] rounded-2xl" />
        )}
        {article.type === "video" && <PlayBadge className="rounded-2xl" />}
      </div>
      {/* pe-12 keeps the last excerpt line clear of the corner notch */}
      <div className="px-2 pe-12 pt-4">
        <h3 className="text-base font-bold leading-snug text-ink sm:text-lg">{article.title}</h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{article.excerpt}</p>
      </div>
    </NotchedCard>
  );
}
