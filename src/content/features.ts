import "server-only";

import { doc, getDoc } from "firebase/firestore/lite";
import { unstable_cache } from "next/cache";
import { getServerFirestore, normalizeKeys } from "@/lib/firestore-server";
import { pick, type Localized } from "./types";

/**
 * "Why Dr. Ahmed Samir Bashandy" cards managed in Firestore — collection "content", document "feature":
 *   items  array of { title { ar, en }, brief { ar, en } }   one entry per card, in display order
 * ("breif" is accepted for brief; each text may also be a plain string.) Written by
 * scripts/import-features.mjs. Empty or missing → the cards from messages/*.json. Refreshed every minute.
 */
type Text = Localized<string>;

export type FeatureRecord = { title: Text; brief: Text };
export type Feature = { title: string; brief: string };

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

async function loadFeatures(): Promise<FeatureRecord[]> {
  const db = getServerFirestore();
  if (!db) return [];
  try {
    const snap = await getDoc(doc(db, "content", "feature"));
    if (!snap.exists()) return [];
    const data = normalizeKeys(snap.data());
    const items = Array.isArray(data.items) ? data.items : [];
    return items.flatMap((raw: unknown) => {
      if (!raw || typeof raw !== "object") return [];
      const o = normalizeKeys(raw as Record<string, unknown>);
      const title = localizedText(o.title);
      const brief = localizedText(o.brief ?? o.breif);
      return title && brief ? [{ title, brief }] : [];
    });
  } catch (err) {
    console.error("[features] Firestore read failed:", err);
    return [];
  }
}

const getFeatureRecords = unstable_cache(loadFeatures, ["features", "v1"], { revalidate: 60, tags: ["features"] });

/** Cards in the page language, or [] when Firestore has none (caller falls back to messages). */
export async function getFeatures(locale: string): Promise<Feature[]> {
  const records = await getFeatureRecords();
  return records.map((r) => ({ title: pick(r.title, locale), brief: pick(r.brief, locale) }));
}
