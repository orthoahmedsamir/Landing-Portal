/** Validation shared by the form (instant feedback) and the server action (source of truth). PRD §5.15. */

export type ContactField = "name" | "phone" | "email" | "notes";
export type ContactErrorKey =
  | "required"
  | "nameLength"
  | "nameInvalid"
  | "phoneInvalid"
  | "emailInvalid"
  | "notesLength"
  | "notesShort";
export type ContactFieldErrors = Partial<Record<ContactField, ContactErrorKey>>;

export type ContactInput = {
  name: string;
  phone: string;
  email: string;
  notes: string;
};

export const CONTACT_FIELDS: ContactField[] = ["name", "phone", "email", "notes"];
export const NAME_MIN = 2;
export const NAME_MAX = 60;
export const EMAIL_MAX = 254;
export const NOTES_MIN = 5;
export const NOTES_MAX = 1000;

/** Egyptian mobile: 01[0125]XXXXXXXX, optionally written with +20 / 0020 and spaces or dashes. */
const EG_MOBILE = /^(?:\+?20|0020)?0?1[0125]\d{8}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** Arabic or Latin letters, spaces and . ' - only (no digits or symbols). */
const NAME_CHARS = /^[\p{L}\p{M}\s.'\-]+$/u;

/** Arabic-Indic digits (٠-٩, ۰-۹) → ASCII so visitors can type either. */
function toAsciiDigits(value: string) {
  return value.replace(/[٠-٩۰-۹]/g, (d) => String(d.charCodeAt(0) & 0xf));
}

export function normalizePhone(phone: string) {
  return toAsciiDigits(phone).replace(/[\s\-()]/g, "");
}

/** Stored phone format: local 11 digits, e.g. 01012345678. Call only on a valid phone. */
export function toLocalPhone(phone: string) {
  return "0" + normalizePhone(phone).slice(-10);
}

export function validateField(field: ContactField, raw: string): ContactErrorKey | undefined {
  switch (field) {
    case "name": {
      const name = raw.trim().replace(/\s+/g, " ");
      if (!name) return "required";
      if (name.length < NAME_MIN || name.length > NAME_MAX) return "nameLength";
      if (!NAME_CHARS.test(name)) return "nameInvalid";
      return undefined;
    }
    case "phone": {
      const phone = normalizePhone(raw);
      if (!phone) return "required";
      if (!EG_MOBILE.test(phone)) return "phoneInvalid";
      return undefined;
    }
    case "email": {
      const email = raw.trim();
      if (!email) return undefined; // optional
      if (email.length > EMAIL_MAX || !EMAIL.test(email)) return "emailInvalid";
      return undefined;
    }
    case "notes": {
      const notes = raw.trim();
      if (!notes) return "required";
      if (notes.length < NOTES_MIN) return "notesShort";
      if (notes.length > NOTES_MAX) return "notesLength";
      return undefined;
    }
  }
}

export function validateContact(input: ContactInput): ContactFieldErrors {
  const errors: ContactFieldErrors = {};
  for (const field of CONTACT_FIELDS) {
    const error = validateField(field, input[field]);
    if (error) errors[field] = error;
  }
  return errors;
}
