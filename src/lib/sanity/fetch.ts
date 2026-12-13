import type { QueryParams } from "next-sanity";
import { isSanityConfigured } from "@/sanity/env";
import { client } from "./client";

/**
 * Cached CMS fetch (SPEC §9.4). `tags` are the document `_type`s the query reads; the
 * Sanity webhook revalidates by those tags. Returns null when Sanity is not configured
 * or the request fails, so pages render their empty states instead of crashing.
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
  if (!isSanityConfigured) return null;
  try {
    return await client.fetch<Result>(query, params, { next: { tags } });
  } catch (error) {
    console.error("sanityFetch failed", {
      tags,
      message: error instanceof Error ? error.message : String(error),
    });
    return null;
  }
}
