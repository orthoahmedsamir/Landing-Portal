import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import type { ComponentType, SVGProps } from "react";

type Tab = {
  key: string;
  label: string;
  count: number;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  /** Link target for this tab (server-rendered, so it works without JavaScript and can be shared). */
  href: { pathname: string; query?: Record<string, string>; hash?: string };
};

/** Segmented link tabs (e.g. Articles / Videos). The active one is marked aria-current. */
export function TypeTabs({ tabs, active, label }: { tabs: Tab[]; active: string; label: string }) {
  return (
    <nav aria-label={label} className="flex justify-center">
      <ul className="flex gap-1.5 rounded-full bg-mint p-1.5 ring-1 ring-inset ring-primary-100">
        {tabs.map(({ key, label: text, count, Icon, href }) => {
          const selected = key === active;
          return (
            <li key={key}>
              <Link
                href={href}
                aria-current={selected ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors sm:px-7 sm:text-base",
                  selected ? "bg-navy-800 text-white shadow-[var(--shadow-button)]" : "text-ink hover:bg-primary-100",
                )}
              >
                <Icon className="h-5 w-5" />
                {text}
                <span
                  className={cn(
                    "min-w-7 rounded-full px-2 py-0.5 text-center text-xs tabular-nums",
                    selected ? "bg-white/15 text-white" : "bg-white text-muted",
                  )}
                >
                  {count}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
