import { z } from "zod";

/*
 * Instagram API with Instagram Login (SPEC §13). Everything that talks to Meta lives
 * here. The access token travels in the query string, so errors are reported by status
 * only — never log a request URL or a fetch error message from this file.
 */

const GRAPH = "https://graph.instagram.com";
const FIELDS =
  "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp";

const mediaSchema = z.object({
  id: z.string(),
  caption: z.string().optional(),
  media_type: z.enum(["IMAGE", "VIDEO", "CAROUSEL_ALBUM"]),
  media_url: z.url().optional(),
  thumbnail_url: z.url().optional(),
  permalink: z.url(),
  timestamp: z.string().optional(),
});
const mediaResponseSchema = z.object({ data: z.array(z.unknown()) });
const refreshSchema = z.object({
  access_token: z.string().min(1),
  expires_in: z.number().positive(),
});

export type InstagramPost = {
  id: string;
  caption: string | null;
  /** Image to show: the photo, or the cover frame of a video or reel. */
  imageUrl: string;
  isVideo: boolean;
  permalink: string;
  timestamp: string | null;
};

/** Only links that really point at Instagram are rendered. */
const isInstagramUrl = (url: string) => {
  const { protocol, hostname } = new URL(url);
  return (
    protocol === "https:" &&
    (hostname === "instagram.com" || hostname.endsWith(".instagram.com"))
  );
};

/** Turns the API payload into posts we can show, skipping anything incomplete. */
export function parseMedia(payload: unknown, limit = 6): InstagramPost[] {
  const response = mediaResponseSchema.safeParse(payload);
  if (!response.success) return [];
  const posts: InstagramPost[] = [];
  for (const item of response.data.data) {
    const media = mediaSchema.safeParse(item);
    if (!media.success) continue;
    const { data } = media;
    const isVideo = data.media_type === "VIDEO";
    const imageUrl = isVideo ? data.thumbnail_url : data.media_url;
    if (!imageUrl || !isInstagramUrl(data.permalink)) continue;
    posts.push({
      id: data.id,
      caption: data.caption?.trim() || null,
      imageUrl,
      isVideo,
      permalink: data.permalink,
      timestamp: data.timestamp ?? null,
    });
    if (posts.length === limit) break;
  }
  return posts;
}

export async function fetchLatestMedia(
  token: string,
  fetcher: typeof fetch = fetch,
): Promise<InstagramPost[]> {
  const url = new URL(`${GRAPH}/me/media`);
  url.searchParams.set("fields", FIELDS);
  url.searchParams.set("limit", "12");
  url.searchParams.set("access_token", token);
  const response = await fetcher(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Instagram media: HTTP ${response.status}`);
  return parseMedia(await response.json());
}

/** Exchanges a long-lived token for a fresh one (valid about 60 days). */
export async function refreshLongLivedToken(
  token: string,
  fetcher: typeof fetch = fetch,
): Promise<{ token: string; expiresAt: Date }> {
  const url = new URL(`${GRAPH}/refresh_access_token`);
  url.searchParams.set("grant_type", "ig_refresh_token");
  url.searchParams.set("access_token", token);
  const response = await fetcher(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok)
    throw new Error(`Instagram refresh: HTTP ${response.status}`);
  const data = refreshSchema.parse(await response.json());
  return {
    token: data.access_token,
    expiresAt: new Date(Date.now() + data.expires_in * 1000),
  };
}
