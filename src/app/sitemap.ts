import type { MetadataRoute } from "next";
import { getArticleParams, getArticle } from "@/content/articles";
import { getBlogs } from "@/content/blogs";
import { listServiceSlugs, findService } from "@/content/services-firestore";
import { routing } from "@/i18n/routing";
import { absoluteUrl, languageAlternates, localePath } from "@/lib/seo";

/** Re-built hourly so new Firestore services and blogs are listed (served at /sitemap.xml). */
export const revalidate = 3600;

type Entry = MetadataRoute.Sitemap[number];

/** One <url> per language, each listing every language version as hreflang alternates. */
function entries(
  path: string,
  opts: Pick<Entry, "changeFrequency" | "priority" | "lastModified"> & {
    locales?: readonly string[];
    images?: (string | null | undefined)[];
  } = {},
): MetadataRoute.Sitemap {
  const { locales = routing.locales, images, ...rest } = opts;
  const alternates = Object.fromEntries(
    Object.entries(languageAlternates(path, locales)).map(([l, p]) => [l, absoluteUrl(p)]),
  );
  const imgs = (images ?? []).filter((i): i is string => Boolean(i)).map(absoluteUrl);
  return locales.map((locale) => ({
    url: absoluteUrl(localePath(locale, path)),
    alternates: { languages: alternates },
    ...(imgs.length > 0 && { images: imgs }),
    ...rest,
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [serviceSlugs, blogs] = await Promise.all([listServiceSlugs(), getBlogs(routing.defaultLocale)]);
  const services = await Promise.all(serviceSlugs.map((slug) => findService(slug, routing.defaultLocale)));

  // Built-in articles exist only in the languages they were written in.
  const articleSlugs = [...new Set(getArticleParams().map((p) => p.slug))];
  const blogSlugs = new Set(blogs.map((b) => b.slug));

  return [
    ...entries("", { changeFrequency: "weekly", priority: 1 }),
    ...entries("/about", { changeFrequency: "monthly", priority: 0.8 }),
    ...entries("/services", { changeFrequency: "weekly", priority: 0.9 }),
    ...entries("/articles", { changeFrequency: "daily", priority: 0.7 }),
    ...entries("/contact", { changeFrequency: "monthly", priority: 0.8 }),
    ...serviceSlugs.flatMap((slug, i) =>
      entries(`/services/${slug}`, { changeFrequency: "monthly", priority: 0.8, images: [services[i]?.image] }),
    ),
    ...articleSlugs
      .filter((slug) => !blogSlugs.has(slug))
      .flatMap((slug) => {
        const locales = routing.locales.filter((l) => getArticle(slug, l));
        const a = getArticle(slug, locales[0]);
        return entries(`/articles/${slug}`, {
          locales,
          changeFrequency: "yearly",
          priority: 0.6,
          lastModified: a?.publishedAt || undefined,
          images: [a?.coverImage],
        });
      }),
    ...blogs.flatMap((b) =>
      entries(`/articles/${b.slug}`, {
        changeFrequency: "yearly",
        priority: 0.6,
        lastModified: b.publishedAt || undefined,
        images: [b.coverImage],
      }),
    ),
  ];
}
