"use client";

import { useLocale, useTranslations } from "next-intl";
import { useActionState, useEffect } from "react";
import { subscribeNewsletter, type NewsletterState } from "@/app/actions/newsletter";
import { cn } from "@/lib/cn";
import { trackEvent } from "@/lib/firebase";

const initialState: NewsletterState = { status: "idle" };

/** Footer newsletter pill (PRD §3, FR-3). */
export function NewsletterForm() {
  const t = useTranslations("newsletter");
  const locale = useLocale();
  const [state, action, pending] = useActionState(subscribeNewsletter, initialState);

  useEffect(() => {
    if (state.status === "success") void trackEvent("newsletter_subscribe");
  }, [state.status]);
  const error = state.status === "error";

  if (state.status === "success") {
    return (
      <p role="status" className="rounded-full bg-primary-500/15 px-5 py-3 text-sm font-medium text-primary-200">
        {t("success")}
      </p>
    );
  }

  return (
    <form action={action} noValidate>
      <input type="hidden" name="locale" value={locale} />
      <div aria-hidden="true" className="absolute -start-[9999px] h-px w-px overflow-hidden">
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div
        className={cn(
          "flex items-center rounded-full bg-black/15 p-1 ring-1 ring-inset transition-colors focus-within:ring-primary-400",
          error ? "ring-red-400" : "ring-white/10",
        )}
      >
        <label htmlFor="newsletter-email" className="sr-only">
          {t("label")}
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder={t("placeholder")}
          defaultValue={error ? state.email : ""}
          aria-invalid={error || undefined}
          aria-describedby={error ? "newsletter-error" : undefined}
          className="min-w-0 flex-1 bg-transparent px-4 text-sm text-white placeholder:text-white/50 focus:outline-none"
        />
        <button
          type="submit"
          disabled={pending}
          className="btn-fx h-10 shrink-0 cursor-pointer rounded-full bg-gradient-to-b from-primary-400 to-primary-600 px-6 text-sm font-semibold text-white hover:from-primary-500 hover:to-primary-700 disabled:opacity-60"
        >
          {pending ? "…" : t("submit")}
        </button>
      </div>
      {error && (
        <p id="newsletter-error" role="alert" className="mt-2 text-xs text-red-300">
          {t(`errors.${state.message}`)}
        </p>
      )}
    </form>
  );
}
