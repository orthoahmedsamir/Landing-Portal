import { normalizeKeys } from "@/lib/normalize-keys";
import { pick, type Localized } from "./types";

/**
 * Parsing for the Firestore "achivments" collection, shared by the server (src/content/achievements.ts)
 * and the browser (ConferencesTabs keeps the list live, so new conferences show without a refresh).
 * Field reference: see src/content/achievements.ts.
 */
export const ACHIEVEMENTS_COLLECTION = "achivments";

export type ConferenceType = "local" | "international";

export type AchievementRecord = {
  id: string;
  title: Localized<string>;
  type: ConferenceType;
  order: number | null;
  /** Cover first, then the gallery, de-duplicated. */
  photos: string[];
};

/** What the UI renders, already in the page language. */
export type Conference = { id: string; title: string; type: ConferenceType; image: string; photos: string[] };

const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
const photoUrl = (v: unknown) => {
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

export function parseAchievement(id: string, raw: Record<string, unknown>): AchievementRecord | null {
  const d = normalizeKeys(raw);
  const title = localizedText(d.title ?? d.name);
  const gallery = d.gallary ?? d.gallery ?? d.photos;
  // An array of URLs, or a single URL typed as a plain string.
  const list = Array.isArray(gallery) ? gallery : [gallery];
  const photos = [...new Set([photoUrl(d.image), ...list.map(photoUrl)].filter((u): u is string => Boolean(u)))];
  if (!title || photos.length === 0) return null;
  const type: ConferenceType = str(d.type)?.toLowerCase() === "local" ? "local" : "international";
  const order = Number(d.order);
  return { id, title, type, order: Number.isFinite(order) && d.order !== undefined ? order : null, photos };
}

/** By `order` when set, else by document id ("1", "2", … "10" in numeric order). */
export const byOrder = (a: AchievementRecord, b: AchievementRecord) =>
  (a.order ?? Infinity) - (b.order ?? Infinity) || a.id.localeCompare(b.id, undefined, { numeric: true });

/** Firestore documents → sorted conferences in the page language. */
export function toConferences(docs: { id: string; data: Record<string, unknown> }[], locale: string): Conference[] {
  return docs
    .map((d) => parseAchievement(d.id, d.data))
    .filter((r): r is AchievementRecord => Boolean(r))
    .sort(byOrder)
    .map((r) => ({ id: r.id, title: pick(r.title, locale), type: r.type, image: r.photos[0], photos: r.photos }));
}
