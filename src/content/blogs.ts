import "server-only";

import { collection, getDocs, Timestamp } from "firebase/firestore/lite";
import { unstable_cache } from "next/cache";
import { getServerFirestore, normalizeKeys } from "@/lib/firestore-server";
import type { ArticleSummary } from "./articles";
import { pick, type Block, type Localized } from "./types";

/**
 * Blog posts imported from the clinic's Facebook page — collection "blogs", one document per post
 * (document id = Facebook post id). Written by scripts/import-blogs.mjs, editable in the console:
 *   type         "video" | "content"   video: the cover gets a play button that opens the Facebook post
 *                                      — optional, default "content"
 *   title        { ar, en }   (or a plain string)
 *   content      { ar, en }   post text (or a plain string)
 *   images       string[]     photo URLs; the first is the card cover ("image" string accepted too)
 *   facebookUrl  string       original post, shown as a reference on the details page — optional
 *   date         timestamp    posted on                                              — optional
 * Newest first. Posts without a title or a photo are skipped. Refreshed every minute.
 */
export type BlogType = "video" | "content";

type BlogRecord = {
  id: string;
  type: BlogType;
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
    type: str(d.type)?.toLowerCase() === "video" ? "video" : "content",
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

const getBlogRecords = unstable_cache(loadBlogs, ["blogs", "v2"], { revalidate: 60, tags: ["blogs"] });

/** Post text minus the line used as the title, so the card excerpt doesn't repeat it. */
function excerpt(content: string, title: string): string {
  const firstLine = title.replace(/…$/, "");
  const text = content.startsWith(firstLine) ? content.slice(content.indexOf("\n") + 1 || content.length) : content;
  return text.replace(/#\S+/g, "").replace(/\s+/g, " ").trim() || content.replace(/\s+/g, " ").trim();
}

/** Facebook blogs as article cards (linking to their details page), newest first. */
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
      href: `/articles/${b.id}`,
      type: b.type,
    };
  });
}

export type BlogDetail = {
  id: string;
  type: BlogType;
  title: string;
  excerpt: string;
  body: Block[];
  images: string[];
  /** Original Facebook post (falls back to the page when the post link is unknown). */
  facebookUrl: string;
  publishedAt: string | null;
};

const BULLET = /^\s*[*·•\-–]\s+/;

/** Plain post text → paragraphs, with runs of "* item" / "· item" lines turned into a list. */
export function textToBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (BULLET.test(line)) {
      const item = line.replace(BULLET, "");
      const last = blocks.at(-1);
      if (last?.type === "list") last.items.push(item);
      else blocks.push({ type: "list", items: [item] });
    } else {
      blocks.push({ type: "p", text: line });
    }
  }
  return blocks;
}

/** One blog in the page language, or null if there is no such document. */
export async function getBlog(id: string, locale: string): Promise<BlogDetail | null> {
  const b = (await getBlogRecords()).find((r) => r.id === id);
  if (!b) return null;
  const title = pick(b.title, locale);
  const content = pick(b.content, locale);
  return {
    id: b.id,
    type: b.type,
    title,
    excerpt: excerpt(content, title).slice(0, 200),
    body: textToBlocks(content),
    images: b.images,
    facebookUrl: b.facebookUrl ?? FACEBOOK_PAGE,
    publishedAt: b.date,
  };
}
