import { ContactSection } from "@/components/contact/ContactSection";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { RichContent } from "@/components/content/RichContent";
import { ShareBar } from "@/components/content/ShareBar";
import { PageHero } from "@/components/sections/PageHero";
import { Container } from "@/components/ui/Container";
import { CalendarIcon, EyeIcon } from "@/components/ui/icons";
import { Media } from "@/components/ui/Media";
import { getArticle, getArticleParams } from "@/content/articles";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getArticleParams();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const article = getArticle(slug, locale);
  if (!article) return {};
  // Only advertise language versions that actually exist.
  const languages: Record<string, string> = {};
  for (const l of ["ar", "en"]) if (getArticle(slug, l)) languages[l] = `/${l}/articles/${slug}`;
  return {
    title: article.title,
    description: article.excerpt,
    alternates: { languages },
    openGraph: { title: article.title, description: article.excerpt, type: "article", publishedTime: article.publishedAt },
  };
}

/** Article details (PRD §4.4). */
export default async function ArticleDetailsPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const article = getArticle(slug, locale);
  if (!article) notFound();

  const [t, format] = await Promise.all([getTranslations("articleDetail"), getFormatter()]);
  const date = new Date(article.publishedAt);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    datePublished: article.publishedAt,
    inLanguage: locale,
    author: { "@type": "Physician", name: "Dr. Ahmed Samir Bashandy" },
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <PageHero
        eyebrow={t("eyebrow")}
        title={article.title}
        overlap={
          <Media
            src={article.coverImage}
            alt={article.title}
            priority
            sizes="(min-width: 1200px) 1150px, 100vw"
            className="mx-auto aspect-[16/9] max-w-[1140px] rounded-[var(--radius-card)] ring-4 ring-white sm:aspect-[21/9] sm:rounded-[2rem]"
          />
        }
      />

      <Container className="max-w-[1140px]! pb-16 pt-6 lg:pb-20">
        <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted sm:text-sm">
          <li className="flex items-center gap-1.5">
            <CalendarIcon className="h-4 w-4" />
            <span className="sr-only">{t("published")}</span>
            <time dateTime={article.publishedAt}>
              {format.dateTime(date, { day: "numeric", month: "long", year: "numeric", numberingSystem: "latn" })}
            </time>
          </li>
          <li aria-hidden="true" className="h-4 w-px bg-slate-300" />
          <li className="flex items-center gap-1.5">
            <EyeIcon className="h-4 w-4" />
            {t("views", { count: String(article.views) })}
          </li>
        </ul>

        <RichContent blocks={article.body} className="mt-6" />

        <div className="mt-10 flex justify-start">
          <ShareBar title={article.title} />
        </div>
      </Container>
      <ContactSection />
    </main>
  );
}
