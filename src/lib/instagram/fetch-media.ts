import { unstable_cache } from "next/cache";
import { fetchLatestMedia, type InstagramPost } from "./api";
import { isInstagramConfigured, loadToken } from "./token-store";

/**
 * The latest 6 Instagram posts, refreshed at most once an hour (SPEC §13). Returns an
 * empty list — never throws — when the feed is not configured, the token has expired or
 * Instagram is unreachable, so the page falls back to the CMS gallery.
 */
const cachedMedia = unstable_cache(
  async (): Promise<InstagramPost[]> => {
    try {
      const stored = await loadToken();
      if (!stored || stored.expiresAt <= new Date()) return [];
      return await fetchLatestMedia(stored.token);
    } catch (error) {
      // Status only: the request URL contains the token.
      console.error(
        "[instagram] feed unavailable:",
        error instanceof Error && error.message.startsWith("Instagram")
          ? error.message
          : "request failed",
      );
      return [];
    }
  },
  ["instagram-media"],
  { revalidate: 3600, tags: ["instagram"] },
);

export async function getInstagramMedia(): Promise<InstagramPost[]> {
  if (!isInstagramConfigured()) return [];
  return cachedMedia();
}
