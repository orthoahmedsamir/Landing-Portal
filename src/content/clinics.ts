import "server-only";

import { collection, getDocs } from "firebase/firestore/lite";
import { unstable_cache } from "next/cache";
import { getServerFirestore, normalizeKeys } from "@/lib/firestore-server";
import { pick, type Localized } from "./types";

/**
 * Clinics managed in Firestore — collection "clinic-info", one document per clinic:
 *   title         { ar, en }                      clinic name
 *   address       { ar, en }
 *   appointments  { ar, en }  (string, or array of strings for several lines)   — optional
 *   contact       [ "0111 599 3974", "16370" ]   phone numbers / hotlines        — optional
 *   location      map link (Google Maps, Bing…)  ("map" is accepted too)         — optional
 *   sort          number, lowest first ("order" is accepted too)                — optional
 *   logo          image URL (Firebase Storage)                                  — optional
 *   link          clinic website                                                — optional
 * Clinics with both a logo and a link also appear in the "trusted by" partners strip.
 * Fields nested inside "title" by mistake are also picked up. Refreshed every 5 minutes.
 */
type Text = Localized<string>;
type Lines = Localized<string[]>;

export type ClinicRecord = {
  id: string;
  name: Text;
  address: Text | null;
  appointments: Lines | null;
  phones: string[];
  mapUrl: string | null;
  logo: string | null;
  link: string | null;
  order: number;
};

/** What the UI renders, already in the page language. */
export type ClinicView = {
  id: string;
  name: string;
  address: string | null;
  appointments: string[];
  phones: { display: string; href: string }[];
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

function localizedLines(v: unknown): Lines | null {
  const lines = (x: unknown): string[] =>
    Array.isArray(x) ? x.map(str).filter((s): s is string => Boolean(s)) : str(x) ? [str(x)!] : [];
  if (typeof v === "string" || Array.isArray(v)) {
    const l = lines(v);
    return l.length ? { ar: l, en: l } : null;
  }
  if (v && typeof v === "object") {
    const o = normalizeKeys(v as Record<string, unknown>);
    const ar = lines(o.ar);
    const en = lines(o.en);
    if (!ar.length && !en.length) return null;
    return { ar: ar.length ? ar : en, en: en.length ? en : ar };
  }
  return null;
}

/** Drops tracking parameters (utm_*, entry, g_ep) from map links. */
function cleanUrl(v: unknown): string | null {
  const s = str(v);
  if (!s || !/^https?:\/\//i.test(s)) return null;
  try {
    const u = new URL(s);
    for (const key of [...u.searchParams.keys()]) if (/^utm_|^entry$|^g_ep$/.test(key)) u.searchParams.delete(key);
    return u.toString();
  } catch {
    return null;
  }
}

/** An http(s) URL kept as-is (signed Storage links need their query string). */
function httpUrl(v: unknown): string | null {
  const s = str(v);
  return s && /^https?:\/\//i.test(s) ? s : null;
}

/** "0111 599 3974" → tel:+201115993974; "16370" (hotline) → tel:16370. */
export function phoneHref(raw: string): string {
  const digits = raw.replace(/[^\d+]/g, "");
  if (/^0\d{9,10}$/.test(digits)) return `tel:+20${digits.slice(1)}`;
  return `tel:${digits}`;
}

/** "sort" as a number (or numeric string); clinics without one go last. */
function sortValue(v: unknown): number {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() ? Number(v) : NaN;
  return Number.isFinite(n) ? n : Number.MAX_SAFE_INTEGER;
}

export function parseClinic(id: string, raw: Record<string, unknown>): ClinicRecord | null {
  const d = normalizeKeys(raw);
  const title = normalizeKeys((d.title && typeof d.title === "object" ? d.title : {}) as Record<string, unknown>);
  const field = (name: string) => d[name] ?? title[name];
  const name = localizedText(d.title) ?? localizedText(d.name);
  if (!name) return null;
  // "contact" is the documented name; also accept common variants typed in the console.
  const contact = field("contact") ?? field("contacts") ?? field("phones") ?? field("phone");
  return {
    id,
    name,
    address: localizedText(field("address")),
    appointments: localizedLines(field("appointments")),
    phones: (Array.isArray(contact) ? contact : [contact]).map(str).filter((s): s is string => Boolean(s)),
    mapUrl: cleanUrl(field("location") ?? field("map")),
    logo: httpUrl(field("logo")),
    link: httpUrl(field("link") ?? field("website") ?? field("url")),
    order: sortValue(field("sort") ?? field("order")),
  };
}

/** Copied from Firestore on 2026-12-25 — used only if Firestore can't be reached. */
const fallback: ClinicRecord[] = [
  {
    id: "Faisal-Clinic",
    name: { ar: "فيصل – برج السلام الطبي", en: "Faisal Clinic – Al Salam Medical Tower" },
    address: { ar: "شارع الملك فيصل، برج السلام الطبي، فيصل، الجيزة.", en: "King Faisal Street, Al Salam Medical Tower, Faisal, Giza." },
    appointments: null,
    phones: ["0111 599 3974"],
    mapUrl: "https://www.google.com/maps/place/481+King+Faisal+St,+Al+Omraneyah+Al+Gharbeyah,+El+Omraniya,+Cairo+Governorate+3546350/@30.0138402,31.2009551,17z",
    logo: null,
    link: null,
    order: 1,
  },
  {
    id: "Dar-Al-Fouad",
    name: { ar: "مستشفى دار الفؤاد – 6 أكتوبر", en: "Dar Al Fouad Hospital – 6th of October" },
    address: {
      ar: "محور 26 يوليو، المنطقة السياحية، الحي المتميز، 6 أكتوبر، الجيزة",
      en: "26th of July Corridor, Touristic Zone, El Motamayez District, 6th of October, Giza.",
    },
    appointments: null,
    phones: ["16370"],
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Dar+Al+Fouad+Hospital+6th+of+October",
    logo: null,
    link: null,
    order: 2,
  },
  {
    id: "Misr-International-Hospital",
    name: { ar: "مستشفى مصر الدولي", en: "Misr International Hospital" },
    address: { ar: "12 شارع السرايا، ميدان فيني، الدقي، الجيزة", en: "12 El Saraya Street, Vini Square, Dokki, Giza." },
    appointments: null,
    phones: ["16010"],
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Misr+International+Hospital+Dokki",
    logo: null,
    link: null,
    order: 3,
  },
];

async function loadClinics(): Promise<ClinicRecord[]> {
  const db = getServerFirestore();
  if (!db) return fallback;
  try {
    const snap = await getDocs(collection(db, "clinic-info"));
    const clinics = snap.docs
      .map((doc) => parseClinic(doc.id, doc.data()))
      .filter((c): c is ClinicRecord => Boolean(c))
      .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
    return clinics.length ? clinics : fallback;
  } catch (err) {
    console.error("[clinics] Firestore read failed, using defaults:", err);
    return fallback;
  }
}

const getClinicRecords = unstable_cache(loadClinics, ["clinic-info", "v5"], { revalidate: 300, tags: ["clinic-info"] });

export async function getClinics(locale: string): Promise<ClinicView[]> {
  const records = await getClinicRecords();
  return records.map((c) => ({
    id: c.id,
    name: pick(c.name, locale),
    address: c.address ? pick(c.address, locale) : null,
    appointments: c.appointments ? pick(c.appointments, locale) : [],
    phones: c.phones.map((p) => ({ display: p, href: phoneHref(p) })),
    mapUrl: c.mapUrl,
  }));
}

/** Clinics with both a logo and a website, for the partners strip. Caption is the title in the page language. */
export async function getClinicPartners(locale: string): Promise<{ id: string; caption: string; logo: string; url: string }[]> {
  const records = await getClinicRecords();
  return records.flatMap((c) =>
    c.logo && c.link ? [{ id: c.id, caption: pick(c.name, locale), logo: c.logo, url: c.link }] : [],
  );
}
