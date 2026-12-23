import type { ComponentType, SVGProps } from "react";
import { getTranslations } from "next-intl/server";
import { socials, type SocialPlatform } from "@/content/site";
import { cn } from "@/lib/cn";
import { FacebookIcon, InstagramIcon, LinkedInIcon, SnapchatIcon, TikTokIcon, WhatsAppIcon } from "../ui/icons";

const icons: Record<SocialPlatform, { Icon: ComponentType<SVGProps<SVGSVGElement>>; color: string }> = {
  facebook: { Icon: FacebookIcon, color: "text-[#1877F2]" },
  instagram: { Icon: InstagramIcon, color: "text-[#E1306C]" },
  tiktok: { Icon: TikTokIcon, color: "text-black" },
  snapchat: { Icon: SnapchatIcon, color: "text-[#E8C500]" },
  linkedin: { Icon: LinkedInIcon, color: "text-[#0A66C2]" },
  whatsapp: { Icon: WhatsAppIcon, color: "text-whatsapp" },
};

type Props = {
  /** Which platforms to show, in order. Defaults to all configured ones. */
  only?: SocialPlatform[];
  size?: "sm" | "md";
  className?: string;
};

/** Round brand-coloured social profile links (PRD §5.16). */
export async function SocialLinks({ only, size = "md", className }: Props) {
  const t = await getTranslations("social");
  const list = only ? only.map((p) => socials.find((s) => s.platform === p)!).filter(Boolean) : socials;

  return (
    <ul className={cn("flex flex-wrap items-center gap-2", className)}>
      {list.map(({ platform, url }) => {
        const { Icon, color } = icons[platform];
        return (
          <li key={platform}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t(platform)}
              title={t(platform)}
              className={cn(
                "flex items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-black/5 transition-transform hover:-translate-y-0.5",
                size === "md" ? "h-11 w-11" : "h-8 w-8",
                color,
              )}
            >
              <Icon className={size === "md" ? "h-5 w-5" : "h-4 w-4"} />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
