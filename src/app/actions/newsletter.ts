"use server";

export type NewsletterState =
  | { status: "idle" }
  | { status: "success" }
  | { status: "error"; message: "emailInvalid" | "generic" | "notConfigured"; email: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Newsletter sign-up (PRD FR-3). Same delivery rule as the contact form:
 * POST to NEWSLETTER_WEBHOOK_URL (e.g. Mailchimp/Brevo via Zapier); without it, dev logs and
 * production reports an error. Duplicate handling belongs to the receiving service.
 */
export async function subscribeNewsletter(_prev: NewsletterState, formData: FormData): Promise<NewsletterState> {
  if (formData.get("website")) return { status: "success" }; // honeypot

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!EMAIL.test(email)) return { status: "error", message: "emailInvalid", email };

  const payload = { email, locale: String(formData.get("locale") ?? "ar"), subscribedAt: new Date().toISOString() };
  const webhook = process.env.NEWSLETTER_WEBHOOK_URL;

  if (!webhook) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[newsletter] signup (no NEWSLETTER_WEBHOOK_URL set): ${JSON.stringify(payload)}`);
      return { status: "success" };
    }
    console.error("[newsletter] NEWSLETTER_WEBHOOK_URL is not configured");
    return { status: "error", message: "notConfigured", email };
  }

  try {
    const res = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
    return { status: "success" };
  } catch (err) {
    console.error("[newsletter] delivery failed:", err);
    return { status: "error", message: "generic", email };
  }
}
