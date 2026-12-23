"use server";

import {
  normalizePhone,
  validateContact,
  type ContactFieldErrors,
  type ContactInput,
} from "@/lib/contact-validation";

export type ContactFormState =
  | { status: "idle" }
  | { status: "success" }
  | {
      status: "error";
      errors?: ContactFieldErrors;
      message?: "generic" | "notConfigured";
      /** What the visitor typed, so the form can restore it (React resets forms after an action). */
      values: ContactInput;
    };

/**
 * Handles the contact / booking form (PRD FR-2, FR-13).
 *
 * Delivery: if CONTACT_WEBHOOK_URL is set, the submission is POSTed there as JSON
 * (e.g. an email service, Zapier/Make, or a CRM). Without it, development logs the
 * submission to the server console and production reports an error so leads are never
 * silently lost. TODO(PRD §12 #7): confirm where submissions should go.
 * TODO: add rate limiting / Turnstile before launch.
 */
export async function submitContact(_prev: ContactFormState, formData: FormData): Promise<ContactFormState> {
  const get = (key: string) => String(formData.get(key) ?? "");

  // Honeypot: real visitors never fill this hidden field. Pretend success for bots.
  if (get("website")) return { status: "success" };

  const input = { name: get("name"), phone: get("phone"), email: get("email"), notes: get("notes") };
  const errors = validateContact(input);
  if (Object.keys(errors).length > 0) return { status: "error", errors, values: input };

  const submission = {
    name: input.name.trim(),
    phone: normalizePhone(input.phone),
    email: input.email.trim() || null,
    notes: input.notes.trim() || null,
    service: get("service") || null,
    locale: get("locale") || "ar",
    page: get("page") || null,
    submittedAt: new Date().toISOString(),
  };

  const webhook = process.env.CONTACT_WEBHOOK_URL;
  if (!webhook) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[contact] submission (no CONTACT_WEBHOOK_URL set): ${JSON.stringify(submission)}`);
      return { status: "success" };
    }
    console.error("[contact] CONTACT_WEBHOOK_URL is not configured");
    return { status: "error", message: "notConfigured", values: input };
  }

  try {
    const res = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(submission),
    });
    if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
    return { status: "success" };
  } catch (err) {
    console.error("[contact] delivery failed:", err);
    return { status: "error", message: "generic", values: input };
  }
}
