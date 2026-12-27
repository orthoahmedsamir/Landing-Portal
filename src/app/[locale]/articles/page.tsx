import { ContactSection } from "@/components/contact/ContactSection";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArticleCard } from "@/components/cards/ArticleCard";
import { PageHero } from "@/components/sections/PageHero";
import { CardGrid } from "@/components/ui/CardGrid";
import { Container } from "@/components/ui/Container";
import { getArticles } from "@/content/articles";
import { getBlogs } from "@/content/blogs";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pageHero.articles" });
  return {
    title: t("eyebrow"),
    description: t("title"),
    alternates: { languages: { ar: "/ar/articles", en: "/en/articles", "x-default": "/ar/articles" } },
  };
}

export default async function ArticlesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  // Facebook blogs from Firestore; the built-in articles until any are imported.
  const blogs = await getBlogs(locale);
  const articles = blogs.length > 0 ? blogs : getArticles(locale);

  // Pagination (PRD FR-5) is added once there are more than 9 articles.
  return (
    <main>
      <PageHero eyebrow={t("pageHero.articles.eyebrow")} title={t("pageHero.articles.title")} />
      <Container className="py-12 lg:py-16">
        {articles.length === 0 ? (
          <p className="py-10 text-center text-muted">{t("articles.empty")}</p>
        ) : (
          <CardGrid>
            {articles.map((a) => (
              <li key={a.href}>
                <ArticleCard article={a} />
              </li>
            ))}
          </CardGrid>
        )}
      </Container>
      <ContactSection />
    </main>
  );
}
