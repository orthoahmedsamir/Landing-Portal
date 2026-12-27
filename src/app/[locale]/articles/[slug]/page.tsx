import { ContactSection } from "@/components/contact/ContactSection";
import type { Metadata } from "next";
import { absoluteUrl, DEFAULT_OG_IMAGE, localePath, pageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { PostCover } from "@/components/content/PostCover";
import { RichContent } from "@/components/content/RichContent";
import { ShareBar } from "@/components/content/ShareBar";
import { breadcrumbs, JsonLd, PHYSICIAN_ID } from "@/components/seo/StructuredData";
import { PageHero } from "@/components/sections/PageHero";
import { Container } from "@/components/ui/Container";
import { CalendarIcon, EyeIcon, FacebookIcon } from "@/components/ui/icons";
import { Media } from "@/components/ui/Media";
import { getArticle, getArticleParams, type ArticleDetail } from "@/content/articles";
import { getBlog, type BlogDetail } from "@/content/blogs";
import { routing } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string; slug: string }> };

// Built-in articles are prerendered; Facebook blogs (Firestore) render on first visit and refresh every minute.
export const dynamicParams = true;
export const revalidate = 60;

export function generateStaticParams() {
  return getArticleParams();
}

type Post = { kind: "article"; article: ArticleDetail } | { kind: "blog"; blog: BlogDetail };

async function findPost(slug: string, locale: string): Promise<Post | null> {
  const article = getArticle(slug, locale);
  if (article) return { kind: "article", article };
  const blog = await getBlog(slug, locale);
  return blog ? { kind: "blog", blog } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = await findPost(slug, locale);
  if (!post) return {};
  const path = `/articles/${slug}`;

  if (post.kind === "blog") {
    const { blog } = post;
    return pageMetadata({
      locale,
      path,
      type: "article",
      title: blog.title,
      description: blog.excerpt,
      publishedTime: blog.publishedAt,
      images: [blog.images[0]],
    });
  }

  const { article } = post;
  return pageMetadata({
    locale,
    path,
    type: "article",
    title: article.title,
    description: article.excerpt,
    publishedTime: article.publishedAt,
    images: [article.coverImage],
    // Only advertise language versions that actually exist.
    locales: routing.locales.filter((l) => getArticle(slug, l)),
  });
}

/** Article details (PRD §4.4) — built-in articles and imported Facebook blogs. */
export default async function ArticleDetailsPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const post = await findPost(slug, locale);
  if (!post) notFound();

  const [t, format] = await Promise.all([getTranslations("articleDetail"), getFormatter()]);
  const formatDate = (iso: string) =>
    format.dateTime(new Date(iso), { day: "numeric", month: "long", year: "numeric", numberingSystem: "latn" });

  const isBlog = post.kind === "blog";
  const title = isBlog ? post.blog.title : post.article.title;
  const excerpt = isBlog ? post.blog.excerpt : post.article.excerpt;
  const publishedAt = isBlog ? post.blog.publishedAt : post.article.publishedAt;
  const body = isBlog ? post.blog.body : post.article.body;

  const cover = isBlog ? post.blog.images[0] : post.article.coverImage;
  const path = `/articles/${slug}`;
  const nav = await getTranslations("nav");
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: title,
      description: excerpt,
      ...(publishedAt && { datePublished: publishedAt, dateModified: publishedAt }),
      image: absoluteUrl(cover ?? DEFAULT_OG_IMAGE.url),
      inLanguage: locale,
      mainEntityOfPage: absoluteUrl(localePath(locale, path)),
      author: { "@id": PHYSICIAN_ID },
      publisher: { "@id": PHYSICIAN_ID },
    },
    breadcrumbs(locale, [
      { name: nav("home"), path: "" },
      { name: nav("articles"), path: "/articles" },
      { name: title, path },
    ]),
  ];

  const coverClass =
    "mx-auto aspect-[16/9] max-w-[1140px] rounded-[var(--radius-card)] ring-4 ring-white sm:aspect-[21/9] sm:rounded-[2rem]";

  const coverMedia = !isBlog ? (
    <Media
      src={post.article.coverImage}
      alt={title}
      priority
      sizes="(min-width: 1200px) 1150px, 100vw"
      className={coverClass}
    />
  ) : (
    <PostCover
      src={post.blog.images[0]}
      alt={title}
      priority
      className={coverClass}
      video={
        post.blog.type === "video"
          ? { href: post.blog.facebookUrl, label: t("playVideo", { title }), caption: t("watchOnFacebook") }
          : undefined
      }
    />
  );

  // Content posts with several photos: the first is the cover, the rest follow the text.
  const extraPhotos = isBlog && post.blog.type === "content" ? post.blog.images.slice(1) : [];

  return (
    <main>
      <JsonLd data={structuredData} />

      <PageHero eyebrow={t("eyebrow")} title={title} overlap={coverMedia} />

      <Container className="max-w-[1140px]! pb-16 pt-6 lg:pb-20">
        <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted sm:text-sm">
          {publishedAt && (
            <li className="flex items-center gap-1.5">
              <CalendarIcon className="h-4 w-4" />
              <span className="sr-only">{t("published")}</span>
              <time dateTime={publishedAt}>{formatDate(publishedAt)}</time>
            </li>
          )}
          {!isBlog && (
            <>
              <li aria-hidden="true" className="h-4 w-px bg-slate-300" />
              <li className="flex items-center gap-1.5">
                <EyeIcon className="h-4 w-4" />
                {t("views", { count: String(post.article.views) })}
              </li>
            </>
          )}
          {isBlog && (
            <>
              {publishedAt && <li aria-hidden="true" className="h-4 w-px bg-slate-300" />}
              <li>
                <a
                  href={post.blog.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-track="facebook_source_click"
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1 font-semibold text-ink ring-1 ring-inset ring-primary-100 transition-colors hover:bg-primary-100"
                >
                  <FacebookIcon className="h-4 w-4 text-[#1877F2]" />
                  {post.blog.type === "video" ? t("watchOnFacebook") : t("viewOnFacebook")}
                </a>
              </li>
            </>
          )}
        </ul>

        <RichContent blocks={body} className="mt-6" />

        {extraPhotos.length > 0 && (
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {extraPhotos.map((src, i) => (
              <li key={src}>
                <a href={src} target="_blank" rel="noopener noreferrer" aria-label={t("openPhoto", { n: String(i + 2) })}>
                  <Media
                    src={src}
                    alt={t("photo", { n: String(i + 2), title })}
                    sizes="(min-width: 1024px) 270px, (min-width: 640px) 33vw, 50vw"
                    className="aspect-square rounded-2xl transition-opacity hover:opacity-90"
                  />
                </a>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-10 flex justify-start">
          <ShareBar title={title} />
        </div>
      </Container>
      <ContactSection />
    </main>
  );
}
