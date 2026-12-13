import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { randomBytes } from "node:crypto";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InstagramGrid } from "@/components/media/instagram-grid";
import { analyticsEvents, isAnalyticsEvent } from "@/lib/analytics/events";
import {
  fetchLatestMedia,
  parseMedia,
  refreshLongLivedToken,
} from "@/lib/instagram/api";
import { decryptToken, encryptToken, parseKey } from "@/lib/instagram/crypto";

vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, children }: { href: string; children: ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));

const key = randomBytes(32);
const TOKEN = "IGTESTTOKEN-not-a-real-token";

const item = (n: number, extra: Record<string, unknown> = {}) => ({
  id: String(n),
  caption: `Post ${n}`,
  media_type: "IMAGE",
  media_url: `https://scontent.cdninstagram.com/v/${n}.jpg`,
  permalink: `https://www.instagram.com/p/${n}/`,
  timestamp: "2026-06-01T08:00:00+0000",
  ...extra,
});

describe("Instagram token encryption", () => {
  it("round-trips and never stores the token in clear text", () => {
    const stored = encryptToken(TOKEN, key);
    expect(stored).not.toContain(TOKEN);
    expect(stored.startsWith("v1.")).toBe(true);
    expect(decryptToken(stored, key)).toBe(TOKEN);
  });

  it("uses a fresh IV every time", () => {
    expect(encryptToken(TOKEN, key)).not.toBe(encryptToken(TOKEN, key));
  });

  it("rejects a tampered value, a wrong key and garbage", () => {
    const stored = encryptToken(TOKEN, key);
    const parts = stored.split(".");
    const flipped = Buffer.from(parts[3] ?? "", "base64url");
    flipped[0] = (flipped[0] ?? 0) ^ 1;
    parts[3] = flipped.toString("base64url");
    expect(decryptToken(parts.join("."), key)).toBeNull();
    expect(decryptToken(stored, randomBytes(32))).toBeNull();
    expect(decryptToken("not-a-token", key)).toBeNull();
  });

  it("accepts a 32-byte key as hex or base64 and nothing else", () => {
    expect(parseKey(key.toString("hex"))?.equals(key)).toBe(true);
    expect(parseKey(key.toString("base64"))?.equals(key)).toBe(true);
    expect(parseKey("too-short")).toBeNull();
    expect(parseKey(undefined)).toBeNull();
  });
});

describe("Instagram media", () => {
  it("keeps the six latest usable posts", () => {
    const payload = { data: Array.from({ length: 9 }, (_, i) => item(i + 1)) };
    const posts = parseMedia(payload);
    expect(posts).toHaveLength(6);
    expect(posts[0]).toMatchObject({
      id: "1",
      caption: "Post 1",
      isVideo: false,
    });
  });

  it("uses the cover frame for videos and skips incomplete or foreign items", () => {
    const posts = parseMedia({
      data: [
        item(1, {
          media_type: "VIDEO",
          thumbnail_url: "https://scontent.cdninstagram.com/v/cover.jpg",
        }),
        item(2, { media_type: "VIDEO", thumbnail_url: undefined }),
        item(3, { media_url: undefined }),
        item(4, { permalink: "https://evil.example/p/4/" }),
        item(5, { permalink: "javascript:alert(1)" }),
        { id: 6 },
        item(7, { caption: undefined, media_type: "CAROUSEL_ALBUM" }),
      ],
    });
    expect(posts.map((post) => post.id)).toEqual(["1", "7"]);
    expect(posts[0]).toMatchObject({
      isVideo: true,
      imageUrl: "https://scontent.cdninstagram.com/v/cover.jpg",
    });
    expect(posts[1]?.caption).toBeNull();
  });

  it("returns nothing for an unexpected payload", () => {
    expect(parseMedia({ error: { message: "bad token" } })).toEqual([]);
    expect(parseMedia(null)).toEqual([]);
  });

  it("requests the media list and reports failures by status only", async () => {
    const ok = vi.fn(async () => Response.json({ data: [item(1)] }));
    const posts = await fetchLatestMedia(TOKEN, ok as unknown as typeof fetch);
    expect(posts).toHaveLength(1);
    const url = (ok.mock.calls[0] as unknown as [URL])[0];
    expect(url.origin + url.pathname).toBe(
      "https://graph.instagram.com/me/media",
    );
    expect(url.searchParams.get("access_token")).toBe(TOKEN);

    const denied = vi.fn(async () => new Response("{}", { status: 400 }));
    const error = await fetchLatestMedia(
      TOKEN,
      denied as unknown as typeof fetch,
    ).catch((e: Error) => e);
    expect((error as Error).message).toBe("Instagram media: HTTP 400");
    expect((error as Error).message).not.toContain(TOKEN);
  });

  it("refreshes a long-lived token", async () => {
    const fetcher = vi.fn(async () =>
      Response.json({
        access_token: "NEW",
        token_type: "bearer",
        expires_in: 5184000,
      }),
    );
    const before = Date.now();
    const fresh = await refreshLongLivedToken(
      TOKEN,
      fetcher as unknown as typeof fetch,
    );
    expect(fresh.token).toBe("NEW");
    expect(fresh.expiresAt.getTime()).toBeGreaterThanOrEqual(
      before + 5184000 * 1000,
    );
    const url = (fetcher.mock.calls[0] as unknown as [URL])[0];
    expect(url.searchParams.get("grant_type")).toBe("ig_refresh_token");
  });
});

describe("InstagramGrid", () => {
  it("links every tile to its post with useful alt text", () => {
    const posts = parseMedia({
      data: [
        item(1),
        item(2, {
          caption: undefined,
          media_type: "VIDEO",
          thumbnail_url: "https://scontent.cdninstagram.com/v/c.jpg",
        }),
      ],
    });
    render(
      <InstagramGrid
        posts={posts}
        fallbackAlt="Instagram post by @justgreentz"
        videoLabel="Video"
        externalLabel="opens in a new tab"
      />,
    );
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute("href", "https://www.instagram.com/p/1/");
    expect(links[0]).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.getByAltText("Post 1")).toBeInTheDocument();
    expect(
      screen.getByAltText("Instagram post by @justgreentz"),
    ).toBeInTheDocument();
    expect(screen.getByText("Video")).toBeInTheDocument();
  });
});

describe("cron route /api/cron/instagram-refresh", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });
  const call = async (secret: string | undefined, authorization?: string) => {
    vi.resetModules();
    vi.stubEnv("CRON_SECRET", secret ?? "");
    vi.stubEnv("DATABASE_URL", "");
    const { GET } = await import("@/app/api/cron/instagram-refresh/route");
    return GET(
      new Request("http://localhost/api/cron/instagram-refresh", {
        headers: authorization ? { authorization } : {},
      }),
    );
  };

  it("rejects requests without the secret", async () => {
    expect((await call("s3cret")).status).toBe(401);
    expect((await call("s3cret", "Bearer wrong")).status).toBe(401);
    expect((await call("s3cret", "s3cret")).status).toBe(401);
  });

  it("is closed when no secret is configured", async () => {
    expect((await call(undefined, "Bearer ")).status).toBe(503);
    expect((await call(undefined, "Bearer undefined")).status).toBe(503);
  });

  it("accepts the secret and does nothing when Instagram is not set up", async () => {
    const response = await call("s3cret", "Bearer s3cret");
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ refreshed: false });
  });
});

describe("analytics events", () => {
  it("only knows the eight events of the spec", () => {
    expect(analyticsEvents).toHaveLength(8);
    expect(isAnalyticsEvent("whatsapp_click")).toBe(true);
    expect(isAnalyticsEvent("someone@example.com")).toBe(false);
    expect(isAnalyticsEvent(null)).toBe(false);
  });
});

describe("AnnouncementBar", () => {
  it("shows the message with its link and can be dismissed", async () => {
    const { AnnouncementBar } =
      await import("@/components/layout/announcement-bar");
    render(
      <AnnouncementBar
        text="TBC: announcement"
        href="/events"
        dismissLabel="Dismiss"
      />,
    );
    expect(
      screen.getByRole("link", { name: "TBC: announcement" }),
    ).toHaveAttribute("href", "/events");
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.queryByText("TBC: announcement")).not.toBeInTheDocument();
    expect(window.sessionStorage.getItem("jgtz-announcement-dismissed")).toBe(
      "1",
    );
  });
});
