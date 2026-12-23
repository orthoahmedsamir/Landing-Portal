/** Validation shared by the form (instant feedback) and the server action (source of truth). PRD §5.15. */

export type ContactField = "name" | "phone" | "email" | "notes";
export type ContactErrorKey = "required" | "nameLength" | "phoneInvalid" | "emailInvalid" | "notesLength";
export type ContactFieldErrors = Partial<Record<ContactField, ContactErrorKey>>;

export type ContactInput = {
  name: string;
  phone: string;
  email: string;
  notes: string;
};

/** Egyptian mobile: 01[0125]XXXXXXXX, optionally written with +20 / 0020 and spaces or dashes. */
const EG_MOBILE = /^(?:\+?20|0020)?0?1[0125]\d{8}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizePhone(phone: string) {
  return phone.replace(/[\s\-()]/g, "");
}

export function validateContact(input: ContactInput): ContactFieldErrors {
  const errors: ContactFieldErrors = {};
  const name = input.name.trim();
  const phone = normalizePhone(input.phone);
  const email = input.email.trim();

  if (!name) errors.name = "required";
  else if (name.length < 2 || name.length > 60) errors.name = "nameLength";

  if (!phone) errors.phone = "required";
  else if (!EG_MOBILE.test(phone)) errors.phone = "phoneInvalid";

  if (email && !EMAIL.test(email)) errors.email = "emailInvalid";

  if (input.notes.length > 1000) errors.notes = "notesLength";

  return errors;
}
