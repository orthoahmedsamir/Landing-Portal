import "server-only";

import { collection, getDocs } from "firebase/firestore/lite";
import { unstable_cache } from "next/cache";
import { getServerFirestore, normalizeKeys } from "@/lib/firestore-server";
import { pick, type Localized } from "./types";

/**
 * Clinics managed in Firestore — collection "clinic-info", one document per clinic:
 *   title         { ar, en }                      clinic name
 *   address       { ar, en }
 *   appointments  [ { ar, en, day }, … ] one entry per appointment                 — optional
 *                 day: "saturday" / "السبت" / 6 (0 = Sunday), or a list of them; "days" is accepted too.
 *                 Without it the day is read from the text ("Saturday at 7 PM"). Plain strings still work.
 *   contact       [ "0111 599 3974", "16370" ]   phone numbers / hotlines        — optional
 *   location      map link (Google Maps, Bing…)  ("map" is accepted too)         — optional
 *   sort          number, lowest first ("order" is accepted too)                — optional
 *   logo          image URL (Firebase Storage)                                  — optional
 *   link          clinic website                                                — optional
 *   slider        true → also shown in the "trusted by" partners strip (logo + name)        — optional
 * In the strip a clinic without a logo gets a map-pin badge, and links to its map location when it has no website.
 * Fields nested inside "title" by mistake are also picked up. Refreshed every 5 minutes.
 */
type Text = Localized<string>;

/** One appointment; days are 0 = Sunday … 6 = Saturday, used to highlight today's appointments. */
export type Appointment = { text: Text; days: number[] };

export type ClinicRecord = {
  id: string;
  name: Text;
  address: Text | null;
  appointments: Appointment[] | null;
  phones: string[];
  mapUrl: string | null;
  logo: string | null;
  link: string | null;
  order: number;
  /** Shown in the "trusted by" partners strip. */
  slider: boolean;
};

/** What the UI renders, already in the page language. */
export type ClinicView = {
  id: string;
  name: string;
  address: string | null;
  appointments: { text: string; days: number[] }[];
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

/** Day names (English and Arabic spellings, incl. common colloquial ones) → 0 = Sunday … 6 = Saturday. */
const DAY_PATTERNS: [number, RegExp][] = [
  [0, /\bsun(day)?\b|الأحد|الاحد/i],
  [1, /\bmon(day)?\b|الإثنين|الاثنين|الاتنين|الإتنين/i],
  [2, /\btue(s|sday)?\b|الثلاثاء|الثلاثا|التلات/i],
  [3, /\bwed(nesday)?\b|الأربعاء|الاربعاء|الأربع|الاربع/i],
  [4, /\bthu(rs|rsday)?\b|الخميس/i],
  [5, /\bfri(day)?\b|الجمعة|الجمعه/i],
  [6, /\bsat(urday)?\b|السبت/i],
];

/** Every day named in a piece of text ("السبت و الاتنين و الخميس" → [1, 4, 6]). */
export function daysIn(text: string): number[] {
  return DAY_PATTERNS.filter(([, re]) => re.test(text)).map(([d]) => d);
}

/** An explicit "day" value: a number 0–6, a day name, or a list of those. */
function parseDays(v: unknown): number[] {
  const one = (x: unknown): number[] =>
    typeof x === "number" && Number.isInteger(x) && x >= 0 && x <= 6 ? [x] : typeof x === "string" ? daysIn(x) : [];
  const days = Array.isArray(v) ? v.flatMap(one) : one(v);
  return [...new Set(days)].sort();
}

function appointment(text: Text, explicit?: unknown): Appointment {
  const days = parseDays(explicit);
  return { text, days: days.length ? days : [...new Set([...daysIn(text.en), ...daysIn(text.ar)])].sort() };
}

function parseAppointments(v: unknown): Appointment[] | null {
  const lines = (x: unknown): string[] =>
    Array.isArray(x) ? x.map(str).filter((s): s is string => Boolean(s)) : str(x) ? [str(x)!] : [];
  let out: Appointment[] = [];
  if (Array.isArray(v)) {
    // [ { ar, en, day }, … ] — how the console stores them today — or plain strings.
    out = v.flatMap((x) => {
      const text = localizedText(x);
      if (!text) return [];
      const o = x && typeof x === "object" ? normalizeKeys(x as Record<string, unknown>) : {};
      return [appointment(text, o.day ?? o.days)];
    });
  } else if (typeof v === "string") {
    out = lines(v).map((l) => appointment({ ar: l, en: l }));
  } else if (v && typeof v === "object") {
    // { ar: [...], en: [...] } — paired by position.
    const o = normalizeKeys(v as Record<string, unknown>);
    const ar = lines(o.ar);
    const en = lines(o.en);
    out = Array.from({ length: Math.max(ar.length, en.length) }, (_, i) =>
      appointment({ ar: ar[i] ?? en[i], en: en[i] ?? ar[i] }),
    );
  }
  return out.length ? out : null;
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

/** A yes/no field: true, or "true"/"yes"/"1" typed as text in the console. */
function flag(v: unknown): boolean {
  return v === true || v === 1 || (typeof v === "string" && /^(true|yes|1)$/i.test(v.trim()));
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
    appointments: parseAppointments(field("appointments")),
    phones: (Array.isArray(contact) ? contact : [contact]).map(str).filter((s): s is string => Boolean(s)),
    mapUrl: cleanUrl(field("location") ?? field("map")),
    logo: httpUrl(field("logo")),
    link: httpUrl(field("link") ?? field("website") ?? field("url")),
    order: sortValue(field("sort") ?? field("order")),
    slider: flag(field("slider")),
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
    slider: false,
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
    slider: false,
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
    slider: false,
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

const getClinicRecords = unstable_cache(loadClinics, ["clinic-info", "v8"], { revalidate: 300, tags: ["clinic-info"] });

export async function getClinics(locale: string): Promise<ClinicView[]> {
  const records = await getClinicRecords();
  return records.map((c) => ({
    id: c.id,
    name: pick(c.name, locale),
    address: c.address ? pick(c.address, locale) : null,
    appointments: (c.appointments ?? []).map((a) => ({ text: pick(a.text, locale), days: a.days })),
    phones: c.phones.map((p) => ({ display: p, href: phoneHref(p) })),
    mapUrl: c.mapUrl,
  }));
}

/** Clinics flagged slider: true, for the partners strip, in "sort" order. Caption is the title in the page language. */
export async function getClinicPartners(
  locale: string,
): Promise<{ id: string; caption: string; logo: string | null; url: string | null }[]> {
  const records = await getClinicRecords();
  return records
    .filter((c) => c.slider)
    .map((c) => ({ id: c.id, caption: pick(c.name, locale), logo: c.logo, url: c.link ?? c.mapUrl }));
}
