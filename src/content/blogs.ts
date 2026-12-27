import "server-only";

import { collection, getDocs, Timestamp } from "firebase/firestore/lite";
import { unstable_cache } from "next/cache";
import { getServerFirestore, normalizeKeys } from "@/lib/firestore-server";
import type { ArticleSummary } from "./articles";
import { pick, type Localized } from "./types";

/**
 * Blog posts imported from the clinic's Facebook page — collection "blogs", one document per post
 * (document id = Facebook post id). Written by scripts/import-blogs.mjs, editable in the console:
 *   title        { ar, en }   (or a plain string)
 *   content      { ar, en }   post text (or a plain string)
 *   images       string[]     photo URLs; the first is the card cover ("image" string accepted too)
 *   facebookUrl  string       original post — cards link here                       — optional
 *   date         timestamp    posted on                                              — optional
 * Newest first. Posts without a title or a photo are skipped. Refreshed every minute.
 */
type BlogRecord = {
  id: string;
  title: Localized<string>;
  content: Localized<string>;
  images: string[];
  facebookUrl: string | null;
  date: string | null;
};

const FACEBOOK_PAGE = "https://www.facebook.com/profile.php?id=61575507786940";

const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
const httpsUrl = (v: unknown) => {
  const s = str(v);
  return s && /^https:\/\/\S+$/i.test(s) ? s : null;
};

function localizedText(v: unknown): Localized<string> | null {
  if (typeof v === "string" && v.trim()) return { ar: v.trim(), en: v.trim() };
  if (v && typeof v === "object") {
    const o = normalizeKeys(v as Record<string, unknown>);
    const ar = str(o.ar) ?? str(o.en);
    const en = str(o.en) ?? str(o.ar);
    return ar && en ? { ar, en } : null;
  }
  return null;
}

function toIso(v: unknown): string | null {
  if (v instanceof Timestamp) return v.toDate().toISOString();
  if (typeof v === "string" && !Number.isNaN(Date.parse(v))) return new Date(v).toISOString();
  return null;
}

export function parseBlog(id: string, raw: Record<string, unknown>): BlogRecord | null {
  const d = normalizeKeys(raw);
  const title = localizedText(d.title);
  const list = Array.isArray(d.images) ? d.images : [d.images ?? d.image];
  const images = [...new Set(list.map(httpsUrl).filter((u): u is string => Boolean(u)))];
  if (!title || images.length === 0) return null;
  const fb = httpsUrl(d.facebookurl);
  return {
    id,
    title,
    content: localizedText(d.content) ?? { ar: "", en: "" },
    images,
    facebookUrl: fb && /^https:\/\/([a-z]+\.)?facebook\.com\//i.test(fb) ? fb : null,
    date: toIso(d.date),
  };
}

async function loadBlogs(): Promise<BlogRecord[]> {
  const db = getServerFirestore();
  if (!db) return [];
  try {
    const snap = await getDocs(collection(db, "blogs"));
    return snap.docs
      .map((doc) => parseBlog(doc.id, doc.data()))
      .filter((b): b is BlogRecord => Boolean(b))
      .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "") || a.id.localeCompare(b.id));
  } catch (err) {
    console.error("[blogs] Firestore read failed:", err);
    return [];
  }
}

const getBlogRecords = unstable_cache(loadBlogs, ["blogs", "v1"], { revalidate: 60, tags: ["blogs"] });

/** Post text minus the line used as the title, so the card excerpt doesn't repeat it. */
function excerpt(content: string, title: string): string {
  const firstLine = title.replace(/…$/, "");
  const text = content.startsWith(firstLine) ? content.slice(content.indexOf("\n") + 1 || content.length) : content;
  return text.replace(/#\S+/g, "").replace(/\s+/g, " ").trim() || content.replace(/\s+/g, " ").trim();
}

/** Facebook blogs as article cards (linking out to the post), newest first. */
export async function getBlogs(locale: string, opts: { limit?: number } = {}): Promise<ArticleSummary[]> {
  const records = await getBlogRecords();
  return records.slice(0, opts.limit ?? Infinity).map((b) => {
    const title = pick(b.title, locale);
    return {
      slug: b.id,
      title,
      excerpt: excerpt(pick(b.content, locale), title),
      coverImage: b.images[0],
      publishedAt: b.date ?? "",
      href: b.facebookUrl ?? FACEBOOK_PAGE,
      external: true,
    };
  });
}
