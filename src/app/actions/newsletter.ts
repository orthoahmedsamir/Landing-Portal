"use server";

import { doc, serverTimestamp, setDoc } from "firebase/firestore/lite";
import { COLLECTIONS, firestoreCode, getServerFirestore } from "@/lib/firestore-server";

export type NewsletterState =
  | { status: "idle" }
  | { status: "success" }
  | { status: "error"; message: "emailInvalid" | "generic" | "notConfigured"; email: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Newsletter sign-up (PRD FR-3).
 *
 * Storage: Firestore collection "newsletterSubscribers", one document per email (the email is the
 * document id), so the same address is never stored twice. firestore.rules allows creating a new
 * subscriber only — re-subscribing an existing address is rejected and treated as success.
 * Optional: NEWSLETTER_WEBHOOK_URL also receives each sign-up (e.g. to sync with Mailchimp/Brevo).
 */
export async function subscribeNewsletter(_prev: NewsletterState, formData: FormData): Promise<NewsletterState> {
  if (formData.get("website")) return { status: "success" }; // honeypot

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!EMAIL.test(email) || email.length > 254) return { status: "error", message: "emailInvalid", email };

  const locale = formData.get("locale") === "en" ? "en" : "ar";
  const db = getServerFirestore();
  const webhook = process.env.NEWSLETTER_WEBHOOK_URL;
  let saved = false;
  let notified = false;

  if (db) {
    try {
      await setDoc(doc(db, COLLECTIONS.newsletter, email), {
        email,
        locale,
        source: "website",
        createdAt: serverTimestamp(),
      });
      saved = true;
    } catch (err) {
      const code = firestoreCode(err);
      if (code === "permission-denied") {
        // Most likely the address is already subscribed (rules only allow creating new documents).
        // If every sign-up logs this, check that firestore.rules has been deployed.
        console.info(`[newsletter] write rejected (permission-denied) — already subscribed or rules not deployed`);
        saved = true;
      } else {
        console.error(`[newsletter] Firestore write failed (${code ?? "unknown"}):`, err);
      }
    }
  }

  if (webhook) {
    try {
      const res = await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, locale, subscribedAt: new Date().toISOString() }),
      });
      if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
      notified = true;
    } catch (err) {
      console.error("[newsletter] webhook failed:", err);
    }
  }

  if (saved || notified) return { status: "success" };

  if (!db && !webhook) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[newsletter] signup (no Firestore or webhook configured): ${email}`);
      return { status: "success" };
    }
    console.error("[newsletter] neither Firestore nor NEWSLETTER_WEBHOOK_URL is configured");
    return { status: "error", message: "notConfigured", email };
  }

  return { status: "error", message: "generic", email };
}
