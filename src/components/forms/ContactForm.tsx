"use client";

import { useLocale, useTranslations } from "next-intl";
import { useActionState, useEffect, useRef, useState, type ComponentType, type SVGProps } from "react";
import { submitContact, type ContactFormState } from "@/app/actions/contact";
import { usePathname } from "@/i18n/navigation";
import { validateContact, type ContactField, type ContactFieldErrors } from "@/lib/contact-validation";
import { cn } from "@/lib/cn";
import { trackEvent } from "@/lib/firebase";
import { AtIcon, CheckIcon, MobileIcon, UserIcon } from "../ui/icons";

type Props = {
  title: string;
  subtitle?: string;
  /** Service slug when used as the booking form on a service page. */
  service?: string;
  /** Anchor id so CTAs can link to the form (e.g. "#book"). */
  id?: string;
  /** "teal" (booking form, default) or "dark" (Contact page) heading colour. */
  titleTone?: "teal" | "dark";
  className?: string;
};

const initialState: ContactFormState = { status: "idle" };

/** Contact / booking form (PRD §5.15). */
export function ContactForm({ title, subtitle, service, id, titleTone = "teal", className }: Props) {
  const t = useTranslations("form");
  const locale = useLocale();
  const pathname = usePathname();
  const [state, action, pending] = useActionState(submitContact, initialState);
  const [clientErrors, setClientErrors] = useState<ContactFieldErrors>({});
  const formRef = useRef<HTMLFormElement>(null);

  // Analytics (PRD FR-9): one event per successful submission.
  useEffect(() => {
    if (state.status === "success") void trackEvent("form_submit", { form: service ? "booking" : "contact", service });
  }, [state.status, service]);
  const headingId = `contact-form-title${service ? `-${service}` : ""}`;

  const serverErrors = state.status === "error" ? state.errors ?? {} : {};
  // Restore what the visitor typed after a failed submit (React resets the form after an action).
  const values = state.status === "error" ? state.values : undefined;
  const errors: ContactFieldErrors = { ...serverErrors, ...clientErrors };

  // Move focus to the first invalid field after a failed submit.
  useEffect(() => {
    const first = (["name", "phone", "email", "notes"] as ContactField[]).find((f) => errors[f]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, clientErrors]);

  if (state.status === "success") {
    return (
      <div id={id} className={cn("flex flex-col items-center justify-center rounded-[var(--radius-card)] bg-mint p-8 text-center", className)} role="status">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-500 text-white">
          <CheckIcon className="h-7 w-7" />
        </span>
        <h2 className="mt-4 text-xl font-bold text-ink">{t("successTitle")}</h2>
        <p className="mt-2 max-w-sm text-sm text-muted">{t("successText")}</p>
      </div>
    );
  }

  return (
    <form
      id={id}
      ref={formRef}
      action={action}
      noValidate
      aria-labelledby={headingId}
      className={className}
      onSubmit={(e) => {
        const fd = new FormData(e.currentTarget);
        const found = validateContact({
          name: String(fd.get("name") ?? ""),
          phone: String(fd.get("phone") ?? ""),
          email: String(fd.get("email") ?? ""),
          notes: String(fd.get("notes") ?? ""),
        });
        setClientErrors(found);
        if (Object.keys(found).length > 0) e.preventDefault();
      }}
    >
      <h2
        id={headingId}
        className={cn("text-2xl font-bold sm:text-3xl", titleTone === "dark" ? "text-ink" : "text-primary-500")}
      >
        {title}
      </h2>
      {subtitle && <p className="mt-2 text-sm text-muted sm:text-base">{subtitle}</p>}

      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="page" value={pathname} />
      {service && <input type="hidden" name="service" value={service} />}
      {/* Honeypot — hidden from people and assistive tech */}
      <div aria-hidden="true" className="absolute -start-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="mt-7 space-y-6">
        <Field name="name" defaultValue={values?.name} required label={t("name")} placeholder={t("namePlaceholder")} Icon={UserIcon} autoComplete="name" error={errors.name && t(`errors.${errors.name}`)} />
        <Field name="phone" defaultValue={values?.phone} type="tel" latin label={t("phone")} placeholder={t("phonePlaceholder")} Icon={MobileIcon} autoComplete="tel" required error={errors.phone && t(`errors.${errors.phone}`)} />
        <Field name="email" defaultValue={values?.email} type="email" latin label={t("email")} placeholder={t("emailPlaceholder")} Icon={AtIcon} autoComplete="email" error={errors.email && t(`errors.${errors.email}`)} />
        <Field name="notes" defaultValue={values?.notes} multiline label={t("notes")} placeholder={t("notesPlaceholder")} error={errors.notes && t(`errors.${errors.notes}`)} />
      </div>

      {state.status === "error" && state.message && (
        <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {t(`errors.${state.message}`)}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-7 inline-flex h-12 min-w-44 items-center justify-center rounded-full bg-gradient-to-b from-primary-400 to-primary-600 px-8 font-semibold text-white shadow-[var(--shadow-button)] transition-colors hover:from-primary-500 hover:to-primary-700 disabled:opacity-60"
      >
        {pending ? t("sending") : t("submit")}
      </button>
    </form>
  );
}

type FieldProps = {
  name: ContactField;
  label: string;
  placeholder: string;
  Icon?: ComponentType<SVGProps<SVGSVGElement>>;
  type?: string;
  /** Field holds Latin text (phone, email). */
  latin?: boolean;
  autoComplete?: string;
  required?: boolean;
  multiline?: boolean;
  error?: string | false;
  defaultValue?: string;
};

/** Input with the label sitting on the border and an icon at the inline end (as in the design). */
function Field({ name, label, placeholder, Icon, type = "text", latin, autoComplete, required, multiline, error, defaultValue }: FieldProps) {
  const id = `field-${name}`;
  const errorId = `${id}-error`;
  const control = cn(
    "w-full rounded-xl border bg-white px-4 text-sm text-ink placeholder:text-muted/60 transition-colors focus:outline-none focus:ring-2",
    error ? "border-red-400 focus:ring-red-200" : "border-slate-200 focus:border-primary-400 focus:ring-primary-100",
    // Phone/email are Latin text: let the browser pick their direction, but keep them aligned with the page.
    latin && "[unicode-bidi:plaintext] rtl:text-right",
    Icon && "pe-11",
  );
  const common = {
    defaultValue,
    id,
    name,
    placeholder,
    autoComplete,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errorId : undefined,
    "aria-required": required || undefined,
  };

  return (
    <div className="relative">
      <label htmlFor={id} className="absolute -top-2.5 start-4 z-10 bg-white px-1.5 text-sm font-medium text-ink">
        {label}
      </label>
      {multiline ? (
        <textarea {...common} rows={5} maxLength={1000} className={cn(control, "resize-y py-4")} />
      ) : (
        <input {...common} type={type} className={cn(control, "h-13")} />
      )}
      {Icon && <Icon className="pointer-events-none absolute end-4 top-4 h-5 w-5 text-muted" />}
      {error && (
        <p id={errorId} className="mt-1.5 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
