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
    display: "010 123 45 678",
    href: "tel:+201012345678",
  },
  /** Extra numbers listed in the footer. */
  phones: [
    { display: "(+20) 010 950 96 444", href: "tel:+201095096444" },
    { display: "(+20) 010 336 74 666", href: "tel:+201033674666" },
  ],
  email: "ahmedsamir@gmail.com",
  city: { ar: "القاهرة، مصر", en: "Cairo, Egypt" } as Localized<string>,
  whatsappNumber: "201012345678",
  /** Doctor intro video on the About page (YouTube or file URL). TODO(client): provide it. */
  aboutVideoUrl: null as string | null,
  stats: [
    { key: "patients", value: 250, suffix: "+" },
    { key: "years", value: 6, suffix: "" },
    { key: "conferences", value: 80, suffix: "+" },
  ],
  images: {
    /**
     * Hero cut-out photo, mirrored per language so the doctor faces the text
     * (text is on the right in Arabic, on the left in English).
     */
    heroDoctor: {
      ar: "/images/hero/doctor-ar.png",
      en: "/images/hero/doctor-en.png",
    } as Localized<string>,
    aboutHome: "/images/about/about-home.webp" as string | null,
    aboutPagePrimary: "/images/about/about-page-primary.webp" as string | null,
    aboutPageSecondary: "/images/about/about-page-secondary.webp" as string | null,
    /** Doctor banner next to the contact form. */
    contactBanner: "/images/about/doctor-banner.webp" as string | null,
    recoveryDoctor: "/images/recovery/doctor.webp" as string | null,
    doctorBio: "/images/about/doctor-banner.webp" as string | null,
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
 * Slides in the hero media card (silent looping clips or images).
 * TODO(client): slides 2–3 are placeholders — replace with real clips/photos or remove them.
 * With a single slide the arrows are hidden automatically.
 */
export const heroSlides: HeroSlide[] = [
  {
    id: "xray",
    kind: "video",
    src: "/videos/hero-xray.mp4",
    label: { ar: "فحص صورة أشعة للقدم والكاحل", en: "Reviewing a foot and ankle X-ray" },
  },
  {
    id: "surgery",
    kind: "image",
    src: null,
    label: { ar: "جراحة دقيقة للقدم والكاحل", en: "Precise foot and ankle surgery" },
  },
  {
    id: "rehab",
    kind: "image",
    src: null,
    label: { ar: "متابعة وتأهيل بعد العملية", en: "Follow-up and rehab after surgery" },
  },
];

export type SocialPlatform = "facebook" | "instagram" | "tiktok" | "snapchat" | "linkedin" | "whatsapp";

/** TODO(client): real profile URLs. */
export const socials: { platform: SocialPlatform; url: string }[] = [
  { platform: "facebook", url: "https://www.facebook.com/" },
  { platform: "instagram", url: "https://www.instagram.com/" },
  { platform: "tiktok", url: "https://www.tiktok.com/" },
  { platform: "snapchat", url: "https://www.snapchat.com/" },
  { platform: "linkedin", url: "https://www.linkedin.com/" },
  { platform: "whatsapp", url: `https://wa.me/${site.whatsappNumber}` },
];

export type Clinic = {
  id: string;
  name: Localized<string>;
  address: Localized<string>;
  hours: Localized<string>;
  mapUrl: string;
};

/**
 * Clinics (PRD §5.13). The design shows "عيادة فيصل" twice; the doctor's banner also mentions
 * Dar Al-Ezam Hospital in Sheikh Zayed, used here as the second location.
 * TODO(PRD §12 #1): confirm both locations and the second clinic's hours.
 */
export const clinics: Clinic[] = [
  {
    id: "faisal",
    name: { ar: "عيادة فيصل", en: "Faisal Clinic" },
    address: {
      ar: "481 ش الملك فيصل - برج السلام الطبي",
      en: "481 King Faisal St. — Al Salam Medical Tower",
    },
    hours: {
      ar: "السبت و الاثنين و الخميس من 7 لـ 10 مساء",
      en: "Sat, Mon & Thu, 7 – 10 PM",
    },
    mapUrl: "https://www.google.com/maps/search/?api=1&query=481+King+Faisal+Street+Giza",
  },
  {
    id: "sheikh-zayed",
    name: { ar: "مستشفى دار العظام - الشيخ زايد", en: "Dar Al-Ezam Hospital — Sheikh Zayed" },
    address: {
      ar: "مستشفى دار العظام، الشيخ زايد",
      en: "Dar Al-Ezam Hospital, Sheikh Zayed",
    },
    hours: {
      ar: "المواعيد بالحجز المسبق",
      en: "By appointment",
    },
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Dar+Al+Ezam+Hospital+Sheikh+Zayed",
  },
];

export type StatKey = (typeof site.stats)[number]["key"];

export function whatsappHref(message: string) {
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
