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

/**
 * Dev and previews show placeholder content so layouts can be judged, but without the
 * "TBC:" marker in front of it. The marker stays in the content itself, so
 * `pnpm content:audit` still lists every placeholder and production still hides them.
 */
export function unmarkPlaceholders<T>(value: T): T {
  if (isPlaceholder(value)) {
    return value.trimStart().slice("TBC:".length).trimStart() as T;
  }
  if (Array.isArray(value)) return value.map(unmarkPlaceholders) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, child]) => [
        key,
        unmarkPlaceholders(child),
      ]),
    ) as T;
  }
  return value;
}
