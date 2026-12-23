import type { Locale } from "@/i18n/routing";

/** A value stored once per language (PRD §7). */
export type Localized<T> = Record<Locale, T>;

export function pick<T>(value: Localized<T>, locale: string): T {
  return value[(locale in value ? locale : "ar") as Locale];
}

/** Rich-text blocks for service and article bodies (rendered by <RichContent>). */
export type Block =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "list"; items: string[] }
  /** Numbered sub-sections with teal headings, e.g. treatment steps or article tips. */
  | { type: "numbered"; items: { title: string; text: string }[] };
