"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { CheckIcon, FacebookIcon, LinkIcon, MailIcon, ShareIcon, WhatsAppIcon } from "../ui/icons";

/**
 * Share pill (PRD §5.16). Instagram / TikTok / Snapchat have no web share URL, so those are
 * reached through the device share sheet ("More") where the browser supports it.
 */
export function ShareBar({ title, className }: { title: string; className?: string }) {
  const t = useTranslations("share");
  const [url, setUrl] = useState("");
  const [canNativeShare, setCanNativeShare] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setUrl(window.location.href);
    setCanNativeShare(typeof navigator.share === "function");
  }, []);

  const enc = encodeURIComponent;
  const links = [
    { key: "facebook", Icon: FacebookIcon, href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`, color: "text-[#1877F2]" },
    { key: "whatsapp", Icon: WhatsAppIcon, href: `https://wa.me/?text=${enc(`${title} ${url}`)}`, color: "text-whatsapp" },
    { key: "email", Icon: MailIcon, href: `mailto:?subject=${enc(title)}&body=${enc(url)}`, color: "text-[#EA4335]" },
  ];

  const button =
    "flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-black/5 transition-transform hover:-translate-y-0.5";

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked — nothing else to do */
    }
  }

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-full bg-primary-50 p-1.5 ps-4 ring-1 ring-inset ring-primary-100",
        className,
      )}
    >
      <span className="me-1 text-sm font-semibold text-ink">{t("label")}</span>
      {links.map(({ key, Icon, href, color }) => (
        <a
          key={key}
          data-track="share_click"
          data-track-label={key}
          href={href}
          target={key === "email" ? undefined : "_blank"}
          rel="noopener noreferrer"
          aria-label={t(key)}
          title={t(key)}
          className={cn(button, color)}
        >
          <Icon className="h-[18px] w-[18px]" />
        </a>
      ))}
      <button type="button" data-track="share_click" data-track-label="copy" onClick={copy} aria-label={copied ? t("copied") : t("copy")} title={t("copy")} className={cn(button, "text-navy-800")}>
        {copied ? <CheckIcon className="h-[18px] w-[18px] text-primary-500" /> : <LinkIcon className="h-[18px] w-[18px]" />}
      </button>
      {canNativeShare && (
        <button
          type="button"
          data-track="share_click"
          data-track-label="native"
          onClick={() => navigator.share({ title, url }).catch(() => {})}
          aria-label={t("more")}
          title={t("more")}
          className={cn(button, "text-navy-800")}
        >
          <ShareIcon className="h-[18px] w-[18px]" />
        </button>
      )}
      <span role="status" className="sr-only">
        {copied ? t("copied") : ""}
      </span>
    </div>
  );
}
