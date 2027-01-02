import "server-only";

import { doc, getDoc } from "firebase/firestore/lite";
import { unstable_cache } from "next/cache";
import { getServerFirestore, normalizeKeys } from "@/lib/firestore-server";

/**
 * Overall ratings on external platforms, managed in Firestore — collection "content",
 * document "ratings":
 *   google   { rate: number (0–5), users: number, link: string (optional) }
 *   vezeeta  { rate: number (0–5), users: number, link: string (optional) }
 * A platform with no valid rate is hidden. Refreshed every minute.
 */
export type PlatformRating = { rate: number; users: number | null; link: string | null };

/** Only http(s) URLs; stray quotes pasted into the console are trimmed. */
function url(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const s = v.trim().replace(/^["'\s]+|["'\s]+$/g, "");
  try {
    const u = new URL(s);
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : null;
  } catch {
    return null;
  }
}
export type PlatformRatings = { google: PlatformRating | null; vezeeta: PlatformRating | null };

const num = (v: unknown) => {
  const n = typeof v === "string" ? Number(v) : v;
  return typeof n === "number" && Number.isFinite(n) ? n : null;
};

function platform(v: unknown): PlatformRating | null {
  if (!v || typeof v !== "object") return null;
  const o = normalizeKeys(v as Record<string, unknown>);
  const rate = num(o.rate);
  if (rate === null || rate <= 0) return null;
  const users = num(o.users);
  return {
    rate: Math.min(rate, 5),
    users: users !== null && users > 0 ? Math.floor(users) : null,
    link: url(o.link ?? o.url),
  };
}

const empty: PlatformRatings = { google: null, vezeeta: null };

async function loadPlatformRatings(): Promise<PlatformRatings> {
  const db = getServerFirestore();
  if (!db) return empty;
  try {
    const snap = await getDoc(doc(db, "content", "ratings"));
    if (!snap.exists()) return empty;
    const d = normalizeKeys(snap.data());
    return { google: platform(d.google), vezeeta: platform(d.vezeeta) };
  } catch (err) {
    console.error("[platform-ratings] Firestore read failed:", err);
    return empty;
  }
}

export const getPlatformRatings = unstable_cache(loadPlatformRatings, ["platform-ratings", "v2"], {
  revalidate: 60,
  tags: ["platform-ratings"],
});
