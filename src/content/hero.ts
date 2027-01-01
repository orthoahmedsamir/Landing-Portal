import "server-only";

import { doc, getDoc } from "firebase/firestore/lite";
import { unstable_cache } from "next/cache";
import { getServerFirestore, normalizeKeys } from "@/lib/firestore-server";
import { pick, type Localized } from "./types";

/**
 * Home hero text managed in Firestore — collection "content":
 *   document "slogan"        title { ar, en }                  the pill above the heading
 *   document "hero-section"  title { ar, en }                  the heading
 *                            sub-title { ar, en }              the highlighted lead ("subtitle" accepted)
 *                            breif { ar, en }                  the paragraph ("brief" accepted)
 * Each field may also be a plain string. Missing fields fall back to messages/*.json. Refreshed every minute.
 */
type Text = Localized<string>;

export type HeroContentRecord = {
  slogan: Text | null;
  title: Text | null;
  subtitle: Text | null;
  brief: Text | null;
};

export type HeroContent = { slogan: string | null; title: string | null; subtitle: string | null; brief: string | null };

const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);

function localizedText(v: unknown): Text | null {
  if (typeof v === "string" && v.trim()) return { ar: v.trim(), en: v.trim() };
  if (v && typeof v === "object") {
    const o = normalizeKeys(v as Record<string, unknown>);
    const ar = str(o.ar) ?? str(o.en);
    const en = str(o.en) ?? str(o.ar);
    return ar && en ? { ar, en } : null;
  }
  return null;
}

const empty: HeroContentRecord = { slogan: null, title: null, subtitle: null, brief: null };

async function loadHeroContent(): Promise<HeroContentRecord> {
  const db = getServerFirestore();
  if (!db) return empty;
  try {
    const [heroSnap, sloganSnap] = await Promise.all([
      getDoc(doc(db, "content", "hero-section")),
      getDoc(doc(db, "content", "slogan")),
    ]);
    const h = heroSnap.exists() ? normalizeKeys(heroSnap.data()) : {};
    const s = sloganSnap.exists() ? normalizeKeys(sloganSnap.data()) : {};
    return {
      slogan: localizedText(s.title),
      title: localizedText(h.title),
      subtitle: localizedText(h["sub-title"] ?? h.subtitle ?? h.sub_title),
      brief: localizedText(h.breif ?? h.brief),
    };
  } catch (err) {
    console.error("[hero] Firestore read failed:", err);
    return empty;
  }
}

const getHeroContentRecord = unstable_cache(loadHeroContent, ["hero-content", "v1"], {
  revalidate: 60,
  tags: ["hero-content"],
});

export async function getHeroContent(locale: string): Promise<HeroContent> {
  const r = await getHeroContentRecord();
  const p = (t: Text | null) => (t ? pick(t, locale) : null);
  return { slogan: p(r.slogan), title: p(r.title), subtitle: p(r.subtitle), brief: p(r.brief) };
}
