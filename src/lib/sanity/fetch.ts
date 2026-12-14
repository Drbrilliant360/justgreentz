import type { QueryParams } from "next-sanity";
import { isSanityConfigured } from "@/sanity/env";
import { client } from "./client";
import {
  showPlaceholders,
  stripPlaceholders,
  unmarkPlaceholders,
} from "./placeholders";

/** No Sanity project: run the same GROQ against the local seed documents. */
async function fetchFromSeed<Result>(
  query: string,
  params: QueryParams,
): Promise<Result> {
  const [{ evaluate, parse }, { seedDocuments }] = await Promise.all([
    import("groq-js"),
    import("@/sanity/seed-data"),
  ]);
  const value = await evaluate(parse(query, { params }), {
    dataset: seedDocuments,
    params,
  });
  return (await value.get()) as Result;
}

/**
 * Cached CMS fetch (SPEC §9.4). `tags` are the document `_type`s the query reads; the
 * Sanity webhook revalidates by those tags.
 * - Sanity not configured: every environment, production included, renders the seed
 *   data, so the site works as a frontend-only build (owner decision).
 * - Request fails: null, so pages render their empty states instead of crashing.
 * - Production never receives placeholder text; dev and previews show it without
 *   the "TBC:" marker.
 */
export async function sanityFetch<Result>({
  query,
  params = {},
  tags,
}: {
  query: string;
  params?: QueryParams;
  tags: string[];
}): Promise<Result | null> {
  try {
    let result: Result;
    if (isSanityConfigured) {
      result = await client.fetch<Result>(query, params, { next: { tags } });
    } else {
      result = await fetchFromSeed<Result>(query, params);
    }
    return showPlaceholders
      ? unmarkPlaceholders(result)
      : stripPlaceholders(result);
  } catch (error) {
    console.error("sanityFetch failed", {
      tags,
      message: error instanceof Error ? error.message : String(error),
    });
    return null;
  }
}
