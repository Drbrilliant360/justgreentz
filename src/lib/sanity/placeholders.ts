/** Production must never show placeholder content (SPEC §22). Previews and dev do. */
export const showPlaceholders = process.env.VERCEL_ENV !== "production";

export const isPlaceholder = (value: unknown): value is string =>
  typeof value === "string" && value.trimStart().startsWith("TBC:");

const isPlaceholderBlock = (value: unknown) =>
  typeof value === "object" &&
  value !== null &&
  (value as { _type?: unknown })._type === "block" &&
  Array.isArray((value as { children?: unknown }).children) &&
  isPlaceholder(
    ((value as { children: { text?: unknown }[] }).children[0] ?? {}).text,
  );

/**
 * Removes every "TBC:" string from a query result: strings become null and rich-text
 * paragraphs are dropped, so components fall into their empty states.
 */
export function stripPlaceholders<T>(value: T): T {
  if (isPlaceholder(value)) return null as T;
  if (Array.isArray(value)) {
    return value
      .filter((item) => !isPlaceholderBlock(item) && !isPlaceholder(item))
      .map(stripPlaceholders) as T;
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, child]) => [
        key,
        stripPlaceholders(child),
      ]),
    ) as T;
  }
  return value;
}
