import type { ComponentType, SVGProps } from "react";
import { getTranslations } from "next-intl/server";
import { getContactInfo } from "@/content/contact-info";
import type { SocialPlatform } from "@/content/site";
import { cn } from "@/lib/cn";
import { DesignIcon } from "../ui/DesignIcon";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  SnapchatIcon,
  TikTokIcon,
  WhatsAppIcon,
} from "../ui/icons";

type IconSpec = { Icon: ComponentType<SVGProps<SVGSVGElement>>; color: string } | { image: string };

const icons: Record<SocialPlatform, IconSpec> = {
  facebook: { Icon: FacebookIcon, color: "text-[#1877F2]" },
  instagram: { Icon: InstagramIcon, color: "text-[#E1306C]" },
  tiktok: { Icon: TikTokIcon, color: "text-black" },
  snapchat: { Icon: SnapchatIcon, color: "text-[#E8C500]" },
  linkedin: { Icon: LinkedInIcon, color: "text-[#0A66C2]" },
  whatsapp: { Icon: WhatsAppIcon, color: "text-whatsapp" },
  // Vezeeta booking page: the official Vezeeta icon (from vezeeta.com), public/images/icons/vezeeta.webp
  vezeeta: { image: "vezeeta" },
};

type Props = {
  /** Platforms to show, in this order. Platforms without a link in Firestore are skipped. Defaults to all. */
  only?: SocialPlatform[];
  /** Platforms to leave out (e.g. WhatsApp where a WhatsApp button is already shown). */
  exclude?: SocialPlatform[];
  size?: "sm" | "md";
  className?: string;
};

/** Round brand-coloured social profile links (PRD §5.16). Links come from Firestore (social-links/contacts). */
export async function SocialLinks({ only, exclude = [], size = "md", className }: Props) {
  const [t, { socials }] = await Promise.all([getTranslations("social"), getContactInfo()]);
  const ordered = only
    ? only.flatMap((p) => socials.filter((s) => s.platform === p))
    : socials;
  const list = ordered.filter((s) => !exclude.includes(s.platform));
  if (list.length === 0) return null;

  return (
    <ul className={cn("flex flex-wrap items-center gap-2", className)}>
      {list.map(({ platform, url }) => {
        const spec = icons[platform];
        return (
          <li key={platform}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t(platform)}
              title={t(platform)}
              data-track="social_click"
              data-track-label={platform}
              className={cn(
                "flex items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-black/5 transition-transform hover:-translate-y-0.5",
                size === "md" ? "h-11 w-11" : "h-8 w-8",
                "Icon" in spec && spec.color,
              )}
            >
              {"Icon" in spec ? (
                <spec.Icon className={size === "md" ? "h-5 w-5" : "h-4 w-4"} />
              ) : (
                <DesignIcon name={spec.image} className={size === "md" ? "h-5 w-5" : "h-4 w-4"} />
              )}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
