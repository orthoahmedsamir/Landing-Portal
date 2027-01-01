import "server-only";

import { doc, getDoc } from "firebase/firestore/lite";
import { unstable_cache } from "next/cache";
import { getServerFirestore, normalizeKeys } from "@/lib/firestore-server";
import { site, socials as fallbackSocials, type SocialPlatform } from "./site";

/**
 * Clinic contact details managed in Firestore, so the clinic can change them without a code change:
 *   collection "social-links" → document "contacts"
 *   fields (all optional strings):
 *     phone      main mobile, any format ("+2011 15993974", "01115993974")
 *     whats | whatsapp   WhatsApp number if different from phone
 *     email      public email address
 *     facebook, insta | instagram, tiktok, snapchat, linkedin   profile URLs
 *     visita | vezeeta   Vezeeta booking page URL
 * Missing fields fall back to src/content/site.ts. Pages refresh the values every 5 minutes.
 */
export type ContactInfo = {
  phone: { display: string; href: string; e164: string };
  /** WhatsApp number without "+", as wa.me expects ("201115993974"). */
  whatsappNumber: string;
  /** The same number for display ("011 1599 3974"). */
  whatsappDisplay: string;
  email: string;
  socials: { platform: SocialPlatform; url: string }[];
  /** Where the values came from — handy when debugging. */
  source: "firestore" | "fallback";
};

export const CONTACT_INFO_REVALIDATE_SECONDS = 300;

/** "+2011 15993974\n" / "01115993974" / "00201115993974" → "+201115993974" (Egypt). Null if not a phone. */
export function toE164(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  let digits = raw.replace(/[^\d+]/g, "");
  if (digits.startsWith("00")) digits = `+${digits.slice(2)}`;
  if (digits.startsWith("0")) digits = `+20${digits.slice(1)}`;
  if (!digits.startsWith("+")) digits = `+${digits}`;
  return /^\+\d{10,14}$/.test(digits) ? digits : null;
}

/** "+201115993974" → "011 1599 3974" (Egyptian mobile style); other numbers stay as given. */
export function formatPhone(e164: string): string {
  const m = /^\+20(1\d)(\d{4})(\d{4})$/.exec(e164);
  return m ? `0${m[1]} ${m[2]} ${m[3]}` : e164;
}

function email(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const v = value.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? v : null;
}

function url(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const v = value.trim();
  return /^https?:\/\/\S+$/i.test(v) ? v : null;
}

const fallback: ContactInfo = {
  phone: { display: site.phone.display, href: site.phone.href, e164: site.phone.href.replace("tel:", "") },
  whatsappNumber: site.whatsappNumber,
  whatsappDisplay: formatPhone(`+${site.whatsappNumber}`),
  email: site.email,
  socials: fallbackSocials,
  source: "fallback",
};

async function loadContactInfo(): Promise<ContactInfo> {
  const db = getServerFirestore();
  if (!db) return fallback;
  try {
    const snap = await getDoc(doc(db, "social-links", "contacts"));
    if (!snap.exists()) return fallback;
    const d = normalizeKeys(snap.data()); // tolerate "phone " / "Facebook" typed in the console

    const e164 = toE164(d.phone);
    const phone = e164 ? { display: formatPhone(e164), href: `tel:${e164}`, e164 } : fallback.phone;
    // WhatsApp uses its own field if set, otherwise the main phone number.
    const whatsappE164 = toE164(d.whats) ?? toE164(d.whatsapp) ?? phone.e164;
    const whatsappNumber = whatsappE164.replace("+", "");

    const candidates: [SocialPlatform, unknown][] = [
      ["facebook", d.facebook],
      ["instagram", d.instagram ?? d.insta],
      ["tiktok", d.tiktok],
      ["snapchat", d.snapchat],
      ["linkedin", d.linkedin],
      ["vezeeta", d.vezeeta ?? d.visita],
    ];
    const socials = candidates
      .map(([platform, value]) => ({ platform, url: url(value) }))
      .filter((s): s is { platform: SocialPlatform; url: string } => Boolean(s.url));
    socials.push({ platform: "whatsapp", url: `https://wa.me/${whatsappNumber}` });

    return {
      phone,
      whatsappNumber,
      whatsappDisplay: formatPhone(whatsappE164),
      email: email(d.email) ?? fallback.email,
      socials,
      source: "firestore",
    };
  } catch (err) {
    console.error("[contact-info] Firestore read failed, using defaults:", err);
    return fallback;
  }
}

/** Cached for 5 minutes and shared by every page render. */
export const getContactInfo = unstable_cache(loadContactInfo, ["contact-info", "v2"], {
  revalidate: CONTACT_INFO_REVALIDATE_SECONDS,
  tags: ["contact-info"],
});

export function whatsappLink(info: ContactInfo, message: string) {
  return `https://wa.me/${info.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
