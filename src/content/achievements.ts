import "server-only";

import { collection, getDocs } from "firebase/firestore/lite";
import { unstable_cache } from "next/cache";
import { getServerFirestore } from "@/lib/firestore-server";
import { ACHIEVEMENTS_COLLECTION, toConferences, type Conference } from "./achievements-shared";

/**
 * Conferences / achievements managed in Firestore — collection "achivments" (spelling as created in
 * the console), one document per conference:
 *   title     { ar, en }   conference name (or a plain string)
 *   image     string       cover photo URL (Firebase Storage)          — optional if gallary has photos
 *   gallary   string[]     more photos shown in the lightbox ("gallery" is accepted too) — optional
 *   type      "local" | "international"                                 — optional, default international
 *   order     number       position in the carousel                     — optional, else by document id
 * Documents without a title or any photo are skipped. The server copy refreshes every minute; open
 * pages get changes live through a Firestore listener (see ConferencesTabs).
 */
export { ACHIEVEMENTS_COLLECTION, type Conference, type ConferenceType } from "./achievements-shared";

type RawDoc = { id: string; data: Record<string, unknown> };

async function loadAchievements(): Promise<RawDoc[]> {
  const db = getServerFirestore();
  if (!db) return [];
  try {
    const snap = await getDocs(collection(db, ACHIEVEMENTS_COLLECTION));
    return snap.docs.map((doc) => ({ id: doc.id, data: doc.data() }));
  } catch (err) {
    console.error("[achievements] Firestore read failed:", err);
    return [];
  }
}

const getAchievementDocs = unstable_cache(loadAchievements, ["achievements", "v3"], {
  revalidate: 60,
  tags: ["achievements"],
});

/** Server render (SEO + first paint). The browser then keeps the list live — see ConferencesTabs. */
export async function getConferences(locale: string): Promise<Conference[]> {
  return toConferences(await getAchievementDocs(), locale);
}
