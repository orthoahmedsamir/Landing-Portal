import { getTranslations } from "next-intl/server";
import { getContactInfo, whatsappLink } from "@/content/contact-info";
import { AnimatedIcon } from "../ui/AnimatedIcon";
import { PhoneRingIcon } from "../ui/PhoneRingIcon";
import { FloatingDock } from "./FloatingDock";

/** Fixed WhatsApp + call buttons in the bottom inline-end corner of every page (PRD §3). */
export async function FloatingContact() {
  const [t, info] = await Promise.all([getTranslations(), getContactInfo()]);
  return (
    <FloatingDock>
      <a
        href={whatsappLink(info, t("common.whatsappMessage"))}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t("floating.whatsapp")}
        title={t("floating.whatsapp")}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-whatsapp shadow-lg ring-1 ring-black/5 transition-transform hover:scale-105 sm:h-14 sm:w-14"
      >
        <AnimatedIcon name="whatsapp" size={112} className="h-8 w-8 sm:h-9 sm:w-9" />
      </a>
      <a
        href={info.phone.href}
        aria-label={t("floating.call")}
        title={t("floating.call")}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-500 text-white shadow-lg ring-4 ring-white transition-transform hover:scale-105 sm:h-14 sm:w-14"
      >
        <PhoneRingIcon className="h-8 w-8 sm:h-9 sm:w-9" />
      </a>
    </FloatingDock>
  );
}
