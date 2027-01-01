"use server";

import { addDoc, collection, serverTimestamp } from "firebase/firestore/lite";
import {
  toLocalPhone,
  validateContact,
  type ContactFieldErrors,
  type ContactInput,
} from "@/lib/contact-validation";
import { COLLECTIONS, firestoreCode, getServerFirestore } from "@/lib/firestore-server";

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
 * Storage: each request is saved to Firestore (collection "contact us"), where the clinic
 * reads it in the Firebase console. firestore.rules only allows creating well-formed documents.
 * Notification (optional): if CONTACT_WEBHOOK_URL is set, the request is also POSTed there
 * (e.g. Zapier/Make → email or WhatsApp to the clinic).
 * The visitor only sees success once at least one of these worked, so leads are never silently lost.
 * TODO: add rate limiting / App Check (reCAPTCHA) before launch to limit spam.
 */
export async function submitContact(_prev: ContactFormState, formData: FormData): Promise<ContactFormState> {
  const get = (key: string) => String(formData.get(key) ?? "");

  // Honeypot: real visitors never fill this hidden field. Pretend success for bots.
  if (get("website")) return { status: "success" };

  const input = { name: get("name"), phone: get("phone"), email: get("email"), notes: get("notes") };
  const errors = validateContact(input);
  if (Object.keys(errors).length > 0) return { status: "error", errors, values: input };

  // Shape must match firestore.rules (isValidContact) and the "contact us" collection:
  // name, phone, email (optional), message, createAt — plus service when sent from a service page.
  const service = get("service").slice(0, 80);
  const email = input.email.trim();
  const submission = {
    name: input.name.trim().replace(/\s+/g, " "),
    phone: toLocalPhone(input.phone),
    ...(email ? { email } : {}),
    message: input.notes.trim(),
    ...(service ? { service } : {}),
  };

  const db = getServerFirestore();
  const webhook = process.env.CONTACT_WEBHOOK_URL;
  let saved = false;
  let notified = false;

  if (db) {
    try {
      await addDoc(collection(db, COLLECTIONS.contact), { ...submission, createAt: serverTimestamp() });
      saved = true;
    } catch (err) {
      console.error(`[contact] Firestore write failed (${firestoreCode(err) ?? "unknown"}):`, err);
    }
  }

  if (webhook) {
    try {
      const res = await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...submission, submittedAt: new Date().toISOString() }),
      });
      if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
      notified = true;
    } catch (err) {
      console.error("[contact] webhook failed:", err);
    }
  }

  if (saved || notified) return { status: "success" };

  if (!db && !webhook) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[contact] submission (no Firestore or webhook configured): ${JSON.stringify(submission)}`);
      return { status: "success" };
    }
    console.error("[contact] neither Firestore nor CONTACT_WEBHOOK_URL is configured");
    return { status: "error", message: "notConfigured", values: input };
  }

  return { status: "error", message: "generic", values: input };
}
