import { ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export type Crumb = { label: string; href?: string };

export function Breadcrumbs({
  items,
  label,
  onDark,
}: {
  items: Crumb[];
  label: string;
  onDark?: boolean;
}) {
  return (
    <nav aria-label={label}>
      <ol
        className={cn(
          "flex flex-wrap items-center gap-x-1 type-small",
          onDark ? "text-mist-300" : "text-ink-600",
        )}
      >
        {items.map((item, index) => (
          <li key={item.label} className="flex items-center gap-x-1">
            {index > 0 && (
              <ChevronRight aria-hidden strokeWidth={1.75} className="size-4" />
            )}
            {item.href ? (
              <Link
                href={item.href}
                className={cn(
                  "inline-flex min-h-11 min-w-11 items-center font-bold underline underline-offset-4",
                  onDark
                    ? "text-lime-300 hover:text-sand-50"
                    : "text-leaf-700 hover:text-forest-900",
                )}
              >
                {item.label}
              </Link>
            ) : (
              <span
                aria-current="page"
                className={cn(
                  "inline-flex min-h-11 items-center",
                  onDark ? "text-sand-50" : "text-ink-900",
                )}
              >
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
