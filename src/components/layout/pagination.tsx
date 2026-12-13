import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type Props = {
  page: number;
  pageCount: number;
  /** Builds a real, crawlable URL for each page (SPEC §8.7). */
  hrefFor: (page: number) => string;
  labels: {
    nav: string;
    previous: string;
    next: string;
    page: (page: number) => string;
  };
};

const itemClasses =
  "inline-flex size-11 items-center justify-center rounded-pill font-bold text-forest-900 hover:bg-leaf-100";

export function Pagination({ page, pageCount, hrefFor, labels }: Props) {
  if (pageCount <= 1) return null;
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1);

  return (
    <nav aria-label={labels.nav}>
      <ul className="flex flex-wrap items-center justify-center gap-2">
        {page > 1 && (
          <li>
            <Link
              href={hrefFor(page - 1)}
              aria-label={labels.previous}
              className={itemClasses}
            >
              <ChevronLeft aria-hidden strokeWidth={1.75} />
            </Link>
          </li>
        )}
        {pages.map((p) => (
          <li key={p}>
            <Link
              href={hrefFor(p)}
              aria-label={labels.page(p)}
              aria-current={p === page ? "page" : undefined}
              className={cn(
                itemClasses,
                p === page && "bg-forest-900 text-sand-50 hover:bg-forest-900",
              )}
            >
              {p}
            </Link>
          </li>
        ))}
        {page < pageCount && (
          <li>
            <Link
              href={hrefFor(page + 1)}
              aria-label={labels.next}
              className={itemClasses}
            >
              <ChevronRight aria-hidden strokeWidth={1.75} />
            </Link>
          </li>
        )}
      </ul>
    </nav>
  );
}
