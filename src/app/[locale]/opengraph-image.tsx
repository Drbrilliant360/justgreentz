import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getTranslations } from "next-intl/server";
import { ImageResponse } from "next/og";
import { toLocale } from "@/i18n/locale";
import { site } from "@/lib/constants/site";

/*
 * Default share image for every page without its own cover (SPEC §15): forest
 * background, the official mark and the site name in Bricolage. The image renderer cannot read
 * CSS variables, so the three brand colours of globals.css are repeated here.
 */
const FOREST_900 = "#0f3d2e";
const LIME_300 = "#c8e26b";
const SAND_50 = "#faf6ee";
const WHITE = "#ffffff";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = site.name;

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "Metadata" });
  const [font, mark] = await Promise.all([
    readFile(
      join(
        process.cwd(),
        "src/assets/fonts/bricolage-grotesque-latin-700-normal.woff",
      ),
    ),
    readFile(join(process.cwd(), "public/brand/logo-mark.png"), "base64"),
  ]);

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 80,
        background: FOREST_900,
        color: SAND_50,
        fontFamily: "Bricolage",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 104,
            height: 104,
            borderRadius: 52,
            background: WHITE,
          }}
        >
          <img
            src={`data:image/png;base64,${mark}`}
            width={84}
            height={84}
            alt=""
          />
        </div>
        <div style={{ fontSize: 48 }}>{site.name}</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
        <div style={{ fontSize: 76, lineHeight: 1.08, maxWidth: 980 }}>
          {t("tagline")}
        </div>
        <div
          style={{
            width: 160,
            height: 10,
            borderRadius: 5,
            background: LIME_300,
          }}
        />
      </div>
    </div>,
    {
      ...size,
      fonts: [{ name: "Bricolage", data: font, style: "normal", weight: 700 }],
    },
  );
}
