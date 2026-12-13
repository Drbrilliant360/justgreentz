import { StatCounter } from "@/components/cards/stat-counter";
import { formatDate } from "@/lib/utils";

export type StatData = {
  _id: string;
  label: string | null;
  value: number | null;
  prefix: string | null;
  suffix: string | null;
  unit: string | null;
  asOfDate: string | null;
  sourceNote: string | null;
};

/** Stats without a positive number or a label are never shown — the site never displays 0 (SPEC §8.1 S4). */
export const publishableStats = (stats: StatData[] | null | undefined) =>
  (stats ?? []).filter(
    (stat) => typeof stat.value === "number" && stat.value > 0 && stat.label,
  );

export function ImpactCounters({
  stats,
  locale,
  asOf,
}: {
  stats: StatData[];
  locale: string;
  asOf: (date: string) => string;
}) {
  return (
    <ul className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
      {stats.map((stat) => (
        <li key={stat._id}>
          <StatCounter
            locale={locale}
            value={stat.value}
            prefix={stat.prefix ?? ""}
            suffix={`${stat.suffix ?? ""}${stat.unit ? ` ${stat.unit}` : ""}`}
            label={stat.label ?? ""}
            note={
              [
                stat.asOfDate && asOf(formatDate(stat.asOfDate, locale)),
                stat.sourceNote,
              ]
                .filter(Boolean)
                .join(" · ") || undefined
            }
          />
        </li>
      ))}
    </ul>
  );
}
