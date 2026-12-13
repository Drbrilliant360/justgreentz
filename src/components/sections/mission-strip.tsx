import { LineArt } from "@/components/media/line-art";
import { Section } from "@/components/layout/section";
import { iconByName } from "@/lib/icons";

type Pillar = {
  _key: string;
  icon: string | null;
  title: string | null;
  text: string | null;
};

/** Home S2: one large mission sentence with three pillars. */
export function MissionStrip({
  statement,
  pillars,
}: {
  statement: string | null;
  pillars: Pillar[];
}) {
  const shown = pillars.filter((pillar) => pillar.title);
  if (!statement && shown.length === 0) return null;

  return (
    <Section>
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        {statement && (
          <div>
            <h2 className="type-h2 text-forest-900">{statement}</h2>
            <LineArt kind="leaf" className="mt-8 h-20 w-36 text-leaf-700" />
          </div>
        )}
        <ul className="space-y-8">
          {shown.map((pillar) => {
            const Icon = iconByName(pillar.icon);
            return (
              <li key={pillar._key} className="flex gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-pill bg-leaf-100 text-forest-900">
                  <Icon aria-hidden strokeWidth={1.75} className="size-6" />
                </span>
                <div>
                  <h3 className="type-h3 text-forest-900">{pillar.title}</h3>
                  {pillar.text && (
                    <p className="mt-1 max-w-[68ch] text-ink-600">
                      {pillar.text}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}
