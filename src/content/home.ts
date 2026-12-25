import { pick, type Localized } from "./types";

/**
 * Data for the Home "proof" sections (PRD §5.8–5.10).
 * TODO(PRD §12 #4–6): everything here is placeholder content taken from the designs —
 * conference titles, patient names and partner logos must come from the client
 * (patient videos also need written consent).
 */

export type ConferenceType = "local" | "international";

type ConferenceRecord = {
  id: string;
  title: Localized<string>;
  type: ConferenceType;
  image: string | null;
};

const conferences: ConferenceRecord[] = [
  {
    id: "middle-east-foot-ankle",
    title: { ar: "مؤتمر الشرق الأوسط للقدم والكاحل", en: "Middle East Foot & Ankle Conference" },
    type: "international",
    image: "/images/conferences/middle-east-foot-ankle.webp",
  },
  {
    id: "european-orthopedics",
    title: { ar: "المؤتمر الأوروبي لجراحة العظام والإصابات", en: "European Congress of Orthopedics & Trauma" },
    type: "international",
    image: "/images/conferences/european-orthopedics.webp",
  },
  {
    id: "international-orthopedics",
    title: { ar: "المؤتمر الدولي لجراحة العظام", en: "International Orthopedic Surgery Conference" },
    type: "international",
    image: "/images/conferences/international-orthopedics.webp",
  },
];

export type Conference = { id: string; title: string; type: ConferenceType; image: string | null };

export function getConferences(locale: string): Conference[] {
  return conferences.map((c) => ({ id: c.id, title: pick(c.title, locale), type: c.type, image: c.image }));
}

type TestimonialRecord = {
  id: string;
  name: Localized<string>;
  rating: 1 | 2 | 3 | 4 | 5;
  /** YouTube URL or a direct video file URL. null = card shows the poster only. */
  videoUrl: string | null;
  poster: string | null;
};

const testimonials: TestimonialRecord[] = [
  { id: "t1", name: { ar: "وليد إبراهيم", en: "Waleed Ibrahim" }, rating: 5, videoUrl: null, poster: "/images/testimonials/t1.webp" },
  { id: "t2", name: { ar: "محمود خالد", en: "Mahmoud Khaled" }, rating: 5, videoUrl: null, poster: "/images/testimonials/t2.webp" },
  { id: "t3", name: { ar: "مصطفى محمد", en: "Mostafa Mohamed" }, rating: 5, videoUrl: null, poster: "/images/testimonials/t3.webp" },
];

export type Testimonial = { id: string; name: string; rating: number; videoUrl: string | null; poster: string | null };

export function getTestimonials(locale: string): Testimonial[] {
  return testimonials.map((t) => ({ ...t, name: pick(t.name, locale) }));
}

type PartnerRecord = { id: string; name: Localized<string>; logo: string | null; url?: string };

const partners: PartnerRecord[] = Array.from({ length: 7 }, (_, i) => ({
  id: `partner-${i + 1}`,
  name: { ar: `شريك ${i + 1}`, en: `Partner ${i + 1}` },
  logo: null,
}));

export type Partner = { id: string; name: string; logo: string | null; url?: string };

export function getPartners(locale: string): Partner[] {
  return partners.map((p) => ({ id: p.id, name: pick(p.name, locale), logo: p.logo, url: p.url }));
}
