import { getTranslations } from "next-intl/server";
import { site, whatsappHref } from "@/content/site";
import { PhoneIcon, WhatsAppIcon } from "../ui/icons";

/** Fixed WhatsApp + call buttons on the inline-end edge of every page (PRD §3). */
export async function FloatingContact() {
  const t = await getTranslations();
  return (
    <div className="fixed end-3 top-1/2 z-40 flex -translate-y-1/2 flex-col gap-3 sm:end-6">
      <a
        href={whatsappHref(t("common.whatsappMessage"))}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t("floating.whatsapp")}
        title={t("floating.whatsapp")}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-whatsapp shadow-lg ring-1 ring-black/5 transition-transform hover:scale-105 sm:h-14 sm:w-14"
      >
        <WhatsAppIcon className="h-7 w-7 sm:h-8 sm:w-8" strokeWidth={1.8} />
      </a>
      <a
        href={site.phone.href}
        aria-label={t("floating.call")}
        title={t("floating.call")}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-500 text-white shadow-lg ring-4 ring-white transition-transform hover:scale-105 sm:h-14 sm:w-14"
      >
        <PhoneIcon className="h-6 w-6 sm:h-7 sm:w-7" />
      </a>
    </div>
  );
}
