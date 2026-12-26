import "server-only";

import { collection, getDocs, Timestamp } from "firebase/firestore/lite";
import { unstable_cache } from "next/cache";
import { getServerFirestore, normalizeKeys } from "@/lib/firestore-server";
import { pick, type Localized } from "./types";

/**
 * Patient ratings managed in Firestore — collection "ratings", one document per review:
 *   patient   { ar, en }   patient name (or a plain string)
 *   comment   { ar, en }   review text (or a plain string)                  — optional
 *   rate      number 1–5   ("rating" is accepted too)
 *   date      timestamp    when the review was written                     — optional
 * Newest first. Reviews without a patient name or a valid rate are skipped. Refreshed every 5 minutes.
 */
type Text = Localized<string>;

export type RatingRecord = {
  id: string;
  patient: Text;
  comment: Text | null;
  rate: number;
  /** ISO string (cache-friendly), or null if no date was set. */
  date: string | null;
};

/** What the UI renders, already in the page language. */
export type RatingView = {
  id: string;
  patient: string;
  comment: string | null;
  rate: number;
  date: string | null;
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

function toIso(v: unknown): string | null {
  if (v instanceof Timestamp) return v.toDate().toISOString();
  if (typeof v === "string" && !Number.isNaN(Date.parse(v))) return new Date(v).toISOString();
  return null;
}

export function parseRating(id: string, raw: Record<string, unknown>): RatingRecord | null {
  const d = normalizeKeys(raw);
  const patient = localizedText(d.patient ?? d.name);
  const rate = Number(d.rate ?? d.rating);
  if (!patient || !Number.isFinite(rate) || rate < 1 || rate > 5) return null;
  return { id, patient, comment: localizedText(d.comment), rate: Math.round(rate), date: toIso(d.date) };
}

async function loadRatings(): Promise<RatingRecord[]> {
  const db = getServerFirestore();
  if (!db) return [];
  try {
    const snap = await getDocs(collection(db, "ratings"));
    return snap.docs
      .map((doc) => parseRating(doc.id, doc.data()))
      .filter((r): r is RatingRecord => Boolean(r))
      .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "") || a.id.localeCompare(b.id));
  } catch (err) {
    console.error("[ratings] Firestore read failed:", err);
    return [];
  }
}

const getRatingRecords = unstable_cache(loadRatings, ["ratings", "v1"], { revalidate: 300, tags: ["ratings"] });

export async function getRatings(locale: string): Promise<RatingView[]> {
  const records = await getRatingRecords();
  const fmt = new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Cairo", // the clinic's time, whatever time zone the server runs in
  });
  return records.map((r) => ({
    id: r.id,
    patient: pick(r.patient, locale),
    comment: r.comment ? pick(r.comment, locale) : null,
    rate: r.rate,
    date: r.date ? fmt.format(new Date(r.date)) : null,
  }));
}
