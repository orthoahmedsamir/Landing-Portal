import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { ChevronIcon } from "./icons";

type Props = {
  page: number;
  totalPages: number;
  /** Path without query, e.g. "/articles". Page 1 links to the bare path. */
  basePath: string;
  /** Extra query kept on every link, e.g. { type: "video" }. */
  query?: Record<string, string>;
  /** Element id to jump to after changing page (the top of the list), so readers don't land at the bottom. */
  anchor?: string;
  labels: { nav: string; previous: string; next: string; page: (n: number) => string };
};

/** Page numbers to show: first, last, current ±1, with "…" gaps. */
function pageList(page: number, total: number): (number | "gap")[] {
  const wanted = new Set([1, total, page - 1, page, page + 1].filter((n) => n >= 1 && n <= total));
  const sorted = [...wanted].sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) out.push(n - sorted[i - 1] === 2 ? n - 1 : "gap");
    out.push(n);
  });
  return out;
}

/** Server-rendered pager using ?page=N links (works without JavaScript, crawlable). */
export function Pagination({ page, totalPages, basePath, query, anchor, labels }: Props) {
  if (totalPages <= 1) return null;
  const href = (n: number) => ({
    pathname: basePath,
    query: { ...query, ...(n > 1 && { page: String(n) }) },
    ...(anchor && { hash: anchor }),
  });
  const item =
    "flex h-11 min-w-11 items-center justify-center rounded-full px-3 text-sm font-semibold transition-colors";
  const idle = "bg-mint text-ink hover:bg-primary-100";

  return (
    <nav aria-label={labels.nav} className="mt-12 flex justify-center">
      <ul className="flex flex-wrap items-center justify-center gap-2">
        <li>
          {page > 1 ? (
            <Link href={href(page - 1)} aria-label={labels.previous} className={cn(item, idle)}>
              <ChevronIcon className="h-5 w-5 ltr:-scale-x-100" />
            </Link>
          ) : (
            <span aria-hidden="true" className={cn(item, "bg-mint text-ink opacity-40")}>
              <ChevronIcon className="h-5 w-5 ltr:-scale-x-100" />
            </span>
          )}
        </li>
        {pageList(page, totalPages).map((n, i) =>
          n === "gap" ? (
            <li key={`gap-${i}`} aria-hidden="true" className="px-1 text-muted">
              …
            </li>
          ) : (
            <li key={n}>
              {n === page ? (
                <span aria-current="page" aria-label={labels.page(n)} className={cn(item, "bg-navy-800 text-white")}>
                  {n}
                </span>
              ) : (
                <Link href={href(n)} aria-label={labels.page(n)} className={cn(item, idle)}>
                  {n}
                </Link>
              )}
            </li>
          ),
        )}
        <li>
          {page < totalPages ? (
            <Link href={href(page + 1)} aria-label={labels.next} className={cn(item, idle)}>
              <ChevronIcon className="h-5 w-5 rtl:-scale-x-100" />
            </Link>
          ) : (
            <span aria-hidden="true" className={cn(item, "bg-mint text-ink opacity-40")}>
              <ChevronIcon className="h-5 w-5 rtl:-scale-x-100" />
            </span>
          )}
        </li>
      </ul>
    </nav>
  );
}
