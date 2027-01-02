import "server-only";

import { doc, getDoc } from "firebase/firestore/lite";
import { unstable_cache } from "next/cache";
import { getServerFirestore, normalizeKeys } from "@/lib/firestore-server";
import { pick, type Localized } from "./types";

/**
 * Footer text managed in Firestore — collection "content", document "footer":
 *   title     { ar, en }   the doctor's title under the logo
 *   breif     { ar, en }   the short bio paragraph ("brief" accepted)
 *   address   { ar, en }   the address shown in "Contact info"
 *   location  string       map link (Google Maps…) the address opens ("map" accepted)
 * Each text field may also be a plain string. Missing fields fall back to messages/*.json / site.ts.
 * Refreshed every minute.
 */
type Text = Localized<string>;

type FooterContentRecord = {
  title: Text | null;
  brief: Text | null;
  address: Text | null;
  mapUrl: string | null;
};

export type FooterContent = {
  title: string | null;
  brief: string | null;
  address: string | null;
  mapUrl: string | null;
};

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

function httpUrl(v: unknown): string | null {
  const s = str(v);
  if (!s || !/^https?:\/\//i.test(s)) return null;
  try {
    return new URL(s).toString();
  } catch {
    return null;
  }
}

const empty: FooterContentRecord = { title: null, brief: null, address: null, mapUrl: null };

async function loadFooterContent(): Promise<FooterContentRecord> {
  const db = getServerFirestore();
  if (!db) return empty;
  try {
    const snap = await getDoc(doc(db, "content", "footer"));
    if (!snap.exists()) return empty;
    const f = normalizeKeys(snap.data());
    return {
      title: localizedText(f.title),
      brief: localizedText(f.breif ?? f.brief),
      address: localizedText(f.address),
      mapUrl: httpUrl(f.location ?? f.map),
    };
  } catch (err) {
    console.error("[footer] Firestore read failed:", err);
    return empty;
  }
}

const getFooterContentRecord = unstable_cache(loadFooterContent, ["footer-content", "v1"], {
  revalidate: 60,
  tags: ["footer-content"],
});

export async function getFooterContent(locale: string): Promise<FooterContent> {
  const r = await getFooterContentRecord();
  const p = (t: Text | null) => (t ? pick(t, locale) : null);
  return { title: p(r.title), brief: p(r.brief), address: p(r.address), mapUrl: r.mapUrl };
}
