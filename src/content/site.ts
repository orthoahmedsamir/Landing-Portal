import type { Localized } from "./types";

/**
 * Site-wide settings (PRD §7 SiteSettings).
 * TODO(PRD §12 #1): phone numbers in the designs disagree (header vs footer vs doctor banner) —
 *   replace with the confirmed ones.
 * TODO(PRD §12 #8, #12): social URLs and the public email are placeholders from the design.
 * Images are `null` until real assets arrive; <Media> renders a placeholder for them.
 */
export const site = {
  /** Main hotline (header, floating button, CTAs). */
  phone: {
    display: "011 1599 3974",
    href: "tel:+201115993974",
  },
  /** Extra numbers listed in the footer. */
  phones: [
    { display: "(+20) 010 950 96 444", href: "tel:+201095096444" },
    { display: "(+20) 010 336 74 666", href: "tel:+201033674666" },
  ],
  email: "ahmedsamir@gmail.com",
  city: { ar: "القاهرة، مصر", en: "Cairo, Egypt" } as Localized<string>,
  whatsappNumber: "201115993974",
  /** Doctor intro video on the About page (YouTube or file URL). TODO(client): provide it. */
  aboutVideoUrl: null as string | null,
  stats: [
    { key: "patients", value: 250, suffix: "+" },
    { key: "years", value: 6, suffix: "" },
    { key: "conferences", value: 80, suffix: "+" },
  ],
  images: {
    /**
     * Home hero photo (doctor at a podium over a teal wave), 1312×1199, opaque. The wave runs off one edge,
     * so the photo is mirrored per language to keep that edge on the frame's outer side, opposite the text
     * (doctor left in Arabic, right in English).
     */
    heroPhoto: {
      ar: "/images/hero/photo-ar.webp",
      en: "/images/hero/photo-en.webp",
    } as Localized<string>,
    aboutHome: "/images/about/about-home.webp" as string | null,
    aboutPagePrimary: "/images/about/about-page-primary.webp" as string | null,
    aboutPageSecondary: "/images/about/about-page-secondary.webp" as string | null,
    /** Doctor banner next to the contact form (Arabic 1672×941, English 1609×977). */
    contactBanner: {
      ar: "/images/about/contact-banner.webp",
      en: "/images/about/contact-banner-en.webp",
    } as Localized<string>,
    recoveryDoctor: "/images/recovery/dr-ahmed-scrubs-teal.webp" as string | null,
    /** Doctor card on the About page (same banners as the contact page). Also the SEO doctor image. */
    doctorBio: {
      ar: "/images/about/contact-banner.webp",
      en: "/images/about/contact-banner-en.webp",
    } as Localized<string>,
    /** Poster for the About intro video (portrait). */
    aboutVideoPoster: "/images/about/video-poster.webp" as string | null,
  },
} as const;

export type HeroSlide = {
  id: string;
  kind: "video" | "image";
  /** null renders a placeholder until the asset arrives. */
  src: string | null;
  label: Localized<string>;
};

/**
 * Slides in the hero media card (silent looping clips or images). A .gif needs a <name>-still.webp beside it.
 * The card auto-advances (see HERO_SLIDE_INTERVAL in HeroMediaSlider).
 * With a single slide the arrows are hidden automatically.
 */
export const heroSlides: HeroSlide[] = [
  {
    id: "knee-pain",
    kind: "image",
    src: "/images/hero/knee-pain.gif",
    label: { ar: "تحديد مصدر ألم المفصل بدقة", en: "Pinpointing the source of joint pain" },
  },
  {
    id: "knee-xray",
    kind: "image",
    src: "/images/hero/knee-xray.gif",
    label: { ar: "أشعة سينية لمفصل الركبة", en: "An X-ray of the knee joint" },
  },
  {
    id: "knee-scan",
    kind: "image",
    src: "/images/hero/knee-scan.gif",
    label: { ar: "قراءة دقيقة لصور الأشعة", en: "Careful reading of the scans" },
  },
];

export type SocialPlatform = "facebook" | "instagram" | "tiktok" | "snapchat" | "linkedin" | "whatsapp" | "vezeeta";

/**
 * Fallback only — the live values come from Firestore (social-links/contacts, see contact-info.ts).
 * Copied from that document on 2026-12-25 so the site stays correct if Firestore is unreachable.
 */
export const socials: { platform: SocialPlatform; url: string }[] = [
  { platform: "facebook", url: "https://www.facebook.com/profile.php?id=61575507786940" },
  { platform: "instagram", url: "https://www.instagram.com/dr_ahmed_samir_bashandy" },
  {
    platform: "vezeeta",
    url: "https://www.vezeeta.com/ar/dr/%D8%AF%D9%83%D8%AA%D9%88%D8%B1-%D8%A7%D8%AD%D9%85%D8%AF--%D8%B3%D9%85%D9%8A%D8%B1-%D8%B9%D8%A8%D8%AF-%D8%A7%D9%84%D9%85%D9%86%D8%B9%D9%85-%D8%B9%D8%B8%D8%A7%D9%85",
  },
  { platform: "whatsapp", url: `https://wa.me/${site.whatsappNumber}` },
];

// Clinics now come from Firestore (collection "clinic-info") — see src/content/clinics.ts.

export type StatKey = (typeof site.stats)[number]["key"];

export function whatsappHref(message: string) {
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
