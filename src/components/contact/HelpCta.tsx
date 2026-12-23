import { getTranslations } from "next-intl/server";
import { site } from "@/content/site";
import { ClipboardIcon, PhoneChatIcon } from "../ui/icons";
import { ActionCard } from "./ActionCard";

/** "Need help? We're always here" heading + two action cards (PRD §5.14). */
export async function HelpCta() {
  const t = await getTranslations("help");

  return (
    <div>
      <HelpHeading title={t("title")} subtitle={t("subtitle")} />
      <div className="mx-auto mt-8 grid max-w-[920px] gap-4 sm:grid-cols-2 lg:gap-5">
        <ActionCard
          tone="teal"
          Icon={ClipboardIcon}
          title={t("form.title")}
          description={t("form.text")}
          cta={{ label: t("form.cta"), href: "/contact#contact-form" }}
        />
        <ActionCard
          tone="navy"
          Icon={PhoneChatIcon}
          title={t("phone.title")}
          description={t("phone.text")}
          cta={{ label: t("phone.cta"), href: site.phone.href }}
        />
      </div>
    </div>
  );
}

export function HelpHeading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="text-center">
      <h2 className="text-2xl font-bold text-primary-500 sm:text-3xl lg:text-4xl">{title}</h2>
      <p className="mx-auto mt-3 max-w-3xl text-sm text-muted sm:text-base">{subtitle}</p>
    </div>
  );
}
