import { getLocale, getTranslations } from "next-intl/server";
import { getArticles } from "@/content/articles";
import { getBlogs } from "@/content/blogs";
import { ArticleCard } from "../cards/ArticleCard";
import { Band } from "../ui/Band";
import { Button } from "../ui/Button";
import { CardGrid } from "../ui/CardGrid";
import { SectionHeading } from "../ui/SectionHeading";

/** Home "Latest articles" band: heading + 3 newest blogs/articles + "view more" (PRD §5.11). */
export async function ArticlesSection() {
  const [t, locale] = await Promise.all([getTranslations("articles.section"), getLocale()]);
  // Newest Facebook blogs from Firestore; the built-in articles until any are imported.
  const blogs = await getBlogs(locale, { limit: 3 });
  const articles = blogs.length > 0 ? blogs : getArticles(locale, { featuredOnly: true, limit: 3 });
  if (articles.length === 0) return null;

  return (
    <Band labelledBy="articles-title">
      <SectionHeading id="articles-title" showMark eyebrow={t("eyebrow")} title={t("title")} echo={1} />
      <CardGrid className="mt-10">
        {articles.map((a) => (
          <li key={a.href}>
            <ArticleCard article={a} tone="white" />
          </li>
        ))}
      </CardGrid>
      <div className="mt-10 flex justify-center">
        <Button href="/articles">{t("viewAll")}</Button>
      </div>
    </Band>
  );
}
