/**
 * Regenerates messages/sw.review.md: every Swahili UI string next to its English
 * source, for native-speaker review before launch (SPEC §14.2). Run: pnpm sw:review
 */
import { readFileSync, writeFileSync } from "node:fs";

type Tree = { [key: string]: string | Tree };

const load = (locale: string): Tree =>
  JSON.parse(
    readFileSync(
      new URL(`../messages/${locale}.json`, import.meta.url),
      "utf8",
    ),
  );

function flatten(tree: Tree, prefix = ""): Record<string, string> {
  return Object.entries(tree).reduce<Record<string, string>>(
    (acc, [key, value]) => {
      const path = prefix ? `${prefix}.${key}` : key;
      return typeof value === "string"
        ? { ...acc, [path]: value }
        : { ...acc, ...flatten(value, path) };
    },
    {},
  );
}

const en = flatten(load("en"));
const sw = flatten(load("sw"));
const cell = (text: string | undefined) =>
  (text ?? "**MISSING**").replaceAll("|", "\\|");

const rows = Object.keys(en).map(
  (key) => `| \`${key}\` | ${cell(en[key])} | ${cell(sw[key])} | ☐ |`,
);

writeFileSync(
  new URL("../messages/sw.review.md", import.meta.url),
  [
    "# Kiswahili review list",
    "",
    "Every Kiswahili string below was drafted by the developer tooling and **must be reviewed by a",
    "native speaker before launch** (SPEC §14.2). Tick the box once a string is approved or corrected",
    "in `messages/sw.json`. Regenerate with `pnpm sw:review`.",
    "",
    "| Key | English | Kiswahili (draft) | Reviewed |",
    "|---|---|---|---|",
    ...rows,
    "",
  ].join("\n"),
);
console.log(`sw.review.md: ${rows.length} strings`);
