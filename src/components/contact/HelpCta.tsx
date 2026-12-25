import { getTranslations } from "next-intl/server";
import { getContactInfo } from "@/content/contact-info";
import { ActionCard } from "./ActionCard";

/** "Need help? We're always here" heading + two action cards (PRD §5.14). */
export async function HelpCta() {
  const [t, { phone }] = await Promise.all([getTranslations("help"), getContactInfo()]);

  return (
    <div>
      <HelpHeading title={t("title")} subtitle={t("subtitle")} />
      <div className="mx-auto mt-8 grid max-w-[920px] gap-4 sm:grid-cols-2 lg:gap-5">
        <ActionCard
          tone="teal"
          icon="help-form"
          title={t("form.title")}
          description={t("form.text")}
          cta={{ label: t("form.cta"), href: "/contact#contact-form" }}
        />
        <ActionCard
          tone="navy"
          icon="help-phone"
          title={t("phone.title")}
          description={t("phone.text")}
          cta={{ label: t("phone.cta"), href: phone.href }}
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
