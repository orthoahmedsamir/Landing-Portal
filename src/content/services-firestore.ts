import "server-only";

import { collection, getDocs } from "firebase/firestore/lite";
import { unstable_cache } from "next/cache";
import { getServerFirestore, normalizeKeys } from "@/lib/firestore-server";
import { getService, getServices, getTreatmentSteps, type ServiceDetail, type ServiceSummary } from "./services";
import { pick, type Block, type Localized } from "./types";

/**
 * Services managed in Firestore — collection "services", one document per service
 * (document id = URL slug, e.g. "foot-ankle-surgery" → /services/foot-ankle-surgery):
 *   title   { ar, en }   (or a plain string)
 *   brief   { ar, en }   short description: card text and the opening of the service page
 *   image   string       cover image URL (Firebase Storage)                    — optional
 *   order   number       position in the list                                  — optional, else by id
 * Written by scripts/import-services.mjs, editable in the console. Documents without a title are
 * skipped. While the collection is empty the built-in services (src/content/services.ts) are shown.
 * Refreshed every minute.
 */
type ServiceDoc = {
  id: string;
  title: Localized<string>;
  brief: Localized<string>;
  image: string | null;
  order: number | null;
};

const SECONDARY_IMAGE = "/images/services/detail-secondary.webp";

const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);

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

export function parseService(id: string, raw: Record<string, unknown>): ServiceDoc | null {
  const d = normalizeKeys(raw);
  const title = localizedText(d.title ?? d.name);
  if (!title) return null;
  const image = str(d.image);
  const order = Number(d.order);
  return {
    id,
    title,
    brief: localizedText(d.brief ?? d.description) ?? { ar: "", en: "" },
    image: image && /^https:\/\/\S+$/i.test(image) ? image : null,
    order: d.order !== undefined && Number.isFinite(order) ? order : null,
  };
}

async function loadServices(): Promise<ServiceDoc[]> {
  const db = getServerFirestore();
  if (!db) return [];
  try {
    const snap = await getDocs(collection(db, "services"));
    return snap.docs
      .map((doc) => parseService(doc.id, doc.data()))
      .filter((s): s is ServiceDoc => Boolean(s))
      .sort(
        (a, b) =>
          (a.order ?? Infinity) - (b.order ?? Infinity) || a.id.localeCompare(b.id, undefined, { numeric: true }),
      );
  } catch (err) {
    console.error("[services] Firestore read failed:", err);
    return [];
  }
}

const getServiceDocs = unstable_cache(loadServices, ["services", "v1"], { revalidate: 60, tags: ["services"] });

function summary(s: ServiceDoc, locale: string): ServiceSummary {
  return { slug: s.id, title: pick(s.title, locale), excerpt: pick(s.brief, locale), image: s.image };
}

/** Services in order: Firestore when it has any, else the built-in list (home: featured only). */
export async function listServices(locale: string, opts: { home?: boolean } = {}): Promise<ServiceSummary[]> {
  const docs = await getServiceDocs();
  if (docs.length === 0) return getServices(locale, { featuredOnly: opts.home });
  return docs.slice(0, opts.home ? 3 : Infinity).map((s) => summary(s, locale));
}

/** One service page: the Firestore document, else the built-in service with that slug. */
export async function findService(slug: string, locale: string): Promise<ServiceDetail | null> {
  const doc = (await getServiceDocs()).find((s) => s.id === slug);
  if (!doc) return getService(slug, locale);
  const intro: Block[] = pick(doc.brief, locale)
    .split(/\n+/)
    .map((text) => text.trim())
    .filter(Boolean)
    .map((text) => ({ type: "p", text }));
  return {
    ...summary(doc, locale),
    secondaryImage: SECONDARY_IMAGE,
    intro,
    steps: getTreatmentSteps(locale),
    closing: [],
  };
}

/** Slugs to prerender: Firestore services (or the built-in ones while it is empty). */
export async function listServiceSlugs(): Promise<string[]> {
  const docs = await getServiceDocs();
  return docs.length > 0 ? docs.map((d) => d.id) : getServices("ar").map((s) => s.slug);
}
