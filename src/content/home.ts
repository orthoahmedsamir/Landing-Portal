import { pick, type Localized } from "./types";

/**
 * Data for the Home "proof" sections (PRD §5.8–5.10).
 * TODO(PRD §12 #5–6): everything here is placeholder content taken from the designs —
 * patient names and partner logos must come from the client (patient videos also need written consent).
 * Conferences come from Firestore (src/content/achievements.ts).
 */

type TestimonialRecord = {
  id: string;
  name: Localized<string>;
  rating: 1 | 2 | 3 | 4 | 5;
  /** YouTube URL or a direct video file URL. null = card shows the poster only. */
  videoUrl: string | null;
  poster: string | null;
};

/** Real patient videos only — empty hides the video carousel (patient ratings come from Firestore). */
const testimonials: TestimonialRecord[] = [];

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
