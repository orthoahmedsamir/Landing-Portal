"use client";

import { useLocale, useTranslations } from "next-intl";
import { useActionState, useCallback, useEffect, useRef, useState, type ComponentType, type SVGProps } from "react";
import { submitContact, type ContactFormState } from "@/app/actions/contact";
import { usePathname } from "@/i18n/navigation";
import {
  CONTACT_FIELDS,
  EMAIL_MAX,
  NAME_MAX,
  NOTES_MAX,
  validateContact,
  validateField,
  type ContactField,
  type ContactFieldErrors,
} from "@/lib/contact-validation";
import { cn } from "@/lib/cn";
import { trackEvent } from "@/lib/firebase";
import { AtIcon, MobileIcon, UserIcon } from "../ui/icons";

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

/** How long the "request received" card stays before the empty form comes back. */
const SUCCESS_RESET_MS = 2 * 60 * 1000;

/** Contact / booking form (PRD §5.15). */
export function ContactForm(props: Props) {
  // Changing the key remounts the form, which clears the action state and all fields.
  const [round, setRound] = useState(0);
  const reset = useCallback(() => setRound((r) => r + 1), []);
  return <ContactFormBody key={round} {...props} onReset={reset} />;
}

function ContactFormBody({
  title,
  subtitle,
  service,
  id,
  titleTone = "teal",
  className,
  onReset,
}: Props & { onReset: () => void }) {
  const t = useTranslations("form");
  const locale = useLocale();
  const pathname = usePathname();
  const [state, action, pending] = useActionState(submitContact, initialState);
  const [clientErrors, setClientErrors] = useState<ContactFieldErrors>({});
  /** Fields the visitor has left (or tried to submit): only these show errors while typing. */
  const [touched, setTouched] = useState<Partial<Record<ContactField, boolean>>>({});
  const formRef = useRef<HTMLFormElement>(null);
  const alertRef = useRef<HTMLParagraphElement>(null);

  // Analytics (PRD FR-9): one event per successful submission.
  useEffect(() => {
    if (state.status === "success") void trackEvent("form_submit", { form: service ? "booking" : "contact", service });
  }, [state.status, service]);

  // After a successful send, show the form again once SUCCESS_RESET_MS has passed.
  useEffect(() => {
    if (state.status !== "success") return;
    const timer = window.setTimeout(onReset, SUCCESS_RESET_MS);
    return () => window.clearTimeout(timer);
  }, [state.status, onReset]);
  const headingId = `contact-form-title${service ? `-${service}` : ""}`;

  const serverErrors = state.status === "error" ? state.errors ?? {} : {};
  // Restore what the visitor typed after a failed submit (React resets the form after an action).
  const values = state.status === "error" ? state.values : undefined;
  // Client checks win once a field has been checked in the browser; server errors fill the rest.
  const errors: ContactFieldErrors = { ...serverErrors };
  for (const f of CONTACT_FIELDS) if (touched[f]) errors[f] = clientErrors[f];

  const check = (field: ContactField, value: string) =>
    setClientErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
  const onBlur = (field: ContactField, value: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    check(field, value);
  };
  const onChange = (field: ContactField, value: string) => {
    if (touched[field]) check(field, value);
  };
  const fieldProps = (field: ContactField) => ({
    defaultValue: values?.[field],
    error: errors[field] && t(`errors.${errors[field]}`),
    onBlur: (v: string) => onBlur(field, v),
    onChange: (v: string) => onChange(field, v),
  });

  // After a failed submit: focus the first invalid field, or bring the send-error box into view.
  useEffect(() => {
    const first = CONTACT_FIELDS.find((f) => errors[f]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    else if (state.status === "error" && state.message) alertRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, clientErrors]);

  if (state.status === "success") {
    return (
      <div
        id={id}
        className={cn("success-card flex flex-col items-center justify-center rounded-[var(--radius-card)] bg-mint p-8 text-center", className)}
        role="status"
      >
        <span className="success-badge relative flex h-14 w-14 items-center justify-center rounded-full bg-primary-500 text-white">
          <span aria-hidden="true" className="success-ring absolute inset-0 rounded-full bg-primary-500" />
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="relative h-7 w-7">
            <path className="success-check" d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <h2 className="success-text mt-4 text-xl font-bold text-ink [animation-delay:0.45s]">{t("successTitle")}</h2>
        <p className="success-text mt-2 max-w-sm text-sm text-muted [animation-delay:0.6s]">{t("successText")}</p>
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
        setTouched({ name: true, phone: true, email: true, notes: true });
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

      {/* Send failure (not a field error): shown at the top, under the subtitle. */}
      {state.status === "error" && state.message && (
        <p ref={alertRef} role="alert" className="mt-5 scroll-mt-28 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {t(`errors.${state.message}`)}
        </p>
      )}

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
        <Field name="name" {...fieldProps("name")} required maxLength={NAME_MAX} label={t("name")} placeholder={t("namePlaceholder")} Icon={UserIcon} autoComplete="name" />
        <Field name="phone" {...fieldProps("phone")} type="tel" inputMode="tel" maxLength={20} latin required label={t("phone")} placeholder={t("phonePlaceholder")} Icon={MobileIcon} autoComplete="tel" />
        <Field name="email" {...fieldProps("email")} type="email" inputMode="email" maxLength={EMAIL_MAX} latin label={t("email")} hint={t("optional")} placeholder={t("emailPlaceholder")} Icon={AtIcon} autoComplete="email" />
        <Field name="notes" {...fieldProps("notes")} multiline required maxLength={NOTES_MAX} label={t("notes")} placeholder={t("notesPlaceholder")} />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="mt-7 inline-flex h-12 min-w-44 cursor-pointer items-center justify-center rounded-full bg-gradient-to-b from-primary-400 to-primary-600 px-8 font-semibold text-white shadow-[var(--shadow-button)] transition-colors hover:from-primary-500 hover:to-primary-700 disabled:cursor-wait disabled:opacity-60"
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
  /** Small text after the label, e.g. "(optional)". */
  hint?: string;
  maxLength?: number;
  inputMode?: "tel" | "email" | "text";
  onBlur?: (value: string) => void;
  onChange?: (value: string) => void;
};

/** Input with the label sitting on the border and an icon at the inline end (as in the design). */
function Field({
  name,
  label,
  placeholder,
  Icon,
  type = "text",
  latin,
  autoComplete,
  required,
  multiline,
  error,
  defaultValue,
  hint,
  maxLength,
  inputMode,
  onBlur,
  onChange,
}: FieldProps) {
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
    maxLength,
    onBlur: (e: { currentTarget: { value: string } }) => onBlur?.(e.currentTarget.value),
    onChange: (e: { currentTarget: { value: string } }) => onChange?.(e.currentTarget.value),
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errorId : undefined,
    "aria-required": required || undefined,
  };

  return (
    <div className="relative">
      <label htmlFor={id} className="absolute -top-2.5 start-4 z-10 bg-white px-1.5 text-sm font-medium text-ink">
        {label}
        {required && <span aria-hidden="true" className="ms-0.5 text-red-500">*</span>}
        {hint && <span className="ms-1 text-xs font-normal text-muted">{hint}</span>}
      </label>
      {multiline ? (
        <textarea {...common} rows={5} className={cn(control, "resize-y py-4")} />
      ) : (
        <input {...common} type={type} inputMode={inputMode} className={cn(control, "h-13")} />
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
