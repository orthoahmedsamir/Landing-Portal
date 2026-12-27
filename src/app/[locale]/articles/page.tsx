import { ContactSection } from "@/components/contact/ContactSection";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArticleCard } from "@/components/cards/ArticleCard";
import { PageHero } from "@/components/sections/PageHero";
import { CardGrid } from "@/components/ui/CardGrid";
import { Container } from "@/components/ui/Container";
import { ClipboardIcon, PlayIcon } from "@/components/ui/icons";
import { Pagination } from "@/components/ui/Pagination";
import { TypeTabs } from "@/components/ui/TypeTabs";
import { getArticles } from "@/content/articles";
import { getBlogs } from "@/content/blogs";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

const PER_PAGE = 9;
const ANCHOR = "articles-list";

type Tab = "content" | "video";

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** ?page=N as a positive integer; anything else is page 1. */
function pageFrom(value: string | string[] | undefined): number | null {
  if (value === undefined) return 1;
  const n = Number(first(value));
  return Number.isInteger(n) && n >= 1 ? n : null;
}

/** ?type=video → Videos tab; no type → Articles; anything else → null (404). */
function tabFrom(value: string | string[] | undefined): Tab | null {
  const v = first(value);
  if (v === undefined || v === "content") return "content";
  return v === "video" ? "video" : null;
}

/** Query string for a tab + page, without defaults (Articles tab, page 1). */
function queryFor(tab: Tab, page = 1): Record<string, string> {
  return { ...(tab === "video" && { type: "video" }), ...(page > 1 && { page: String(page) }) };
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  const tab = tabFrom(query.type) ?? "content";
  const page = pageFrom(query.page) ?? 1;
  const qs = new URLSearchParams(queryFor(tab, page)).toString();
  const suffix = qs ? `?${qs}` : "";
  const [hero, tabs] = await Promise.all([
    getTranslations({ locale, namespace: "pageHero.articles" }),
    getTranslations({ locale, namespace: "articles.tabs" }),
  ]);
  const name = tab === "video" ? tabs("video") : hero("eyebrow");
  return {
    title: page > 1 ? `${name} – ${page}` : name,
    description: hero("title"),
    alternates: {
      canonical: `/${locale}/articles${suffix}`,
      languages: { ar: `/ar/articles${suffix}`, en: `/en/articles${suffix}`, "x-default": `/ar/articles${suffix}` },
    },
  };
}

export default async function ArticlesPage({ params, searchParams }: Props) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  setRequestLocale(locale);
  const t = await getTranslations();

  // Facebook blogs from Firestore; the built-in articles (all "content") until any are imported.
  const blogs = await getBlogs(locale);
  const all = blogs.length > 0 ? blogs : getArticles(locale);
  const byTab: Record<Tab, typeof all> = {
    content: all.filter((a) => a.type !== "video"),
    video: all.filter((a) => a.type === "video"),
  };

  const tab = tabFrom(query.type);
  if (tab === null) notFound();
  const list = byTab[tab];

  // Pagination (PRD FR-5): 9 per page via ?page=N, per tab.
  const totalPages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const page = pageFrom(query.page);
  if (page === null || page > totalPages) notFound();
  const articles = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const tabIcons = { content: ClipboardIcon, video: PlayIcon };

  return (
    <main>
      <PageHero eyebrow={t("pageHero.articles.eyebrow")} title={t("pageHero.articles.title")} />
      <Container className="py-12 lg:py-16">
        {/* Tab and pager links jump here, so the new list starts at the top. */}
        <span id={ANCHOR} aria-hidden="true" className="block scroll-mt-28" />
        <TypeTabs
          label={t("articles.tabs.nav")}
          active={tab}
          tabs={(["content", "video"] as const).map((key) => ({
            key,
            label: t(`articles.tabs.${key}`),
            count: byTab[key].length,
            Icon: tabIcons[key],
            href: { pathname: "/articles", query: queryFor(key), hash: ANCHOR },
          }))}
        />
        <div className="mt-10">
          {articles.length === 0 ? (
            <p className="py-10 text-center text-muted">{t(tab === "video" ? "articles.emptyVideo" : "articles.empty")}</p>
          ) : (
            <CardGrid>
              {articles.map((a) => (
                <li key={a.href}>
                  <ArticleCard article={a} />
                </li>
              ))}
            </CardGrid>
          )}
        </div>
        <Pagination
          page={page}
          totalPages={totalPages}
          basePath="/articles"
          query={queryFor(tab)}
          anchor={ANCHOR}
          labels={{
            nav: t("articles.pagination.nav"),
            previous: t("articles.pagination.previous"),
            next: t("articles.pagination.next"),
            page: (n) => t("articles.pagination.page", { page: String(n) }),
          }}
        />
      </Container>
      <ContactSection />
    </main>
  );
}
