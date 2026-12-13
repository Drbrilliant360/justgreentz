import { revalidateTag } from "next/cache";
import { env } from "@/lib/env";
import { safeEqual } from "@/lib/forms/tokens";
import { refreshLongLivedToken } from "@/lib/instagram/api";
import {
  isInstagramConfigured,
  loadToken,
  saveToken,
} from "@/lib/instagram/token-store";

export const dynamic = "force-dynamic";

/**
 * Weekly Vercel Cron (see vercel.json): refreshes the long-lived Instagram token well
 * before its 60-day expiry (SPEC §13). Vercel sends `Authorization: Bearer CRON_SECRET`;
 * anything else is rejected.
 */
export async function GET(request: Request) {
  const secret = env.CRON_SECRET;
  if (!secret)
    return Response.json({ error: "not configured" }, { status: 503 });
  const header = request.headers.get("authorization") ?? "";
  if (!safeEqual(header, `Bearer ${secret}`)) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  if (!isInstagramConfigured()) {
    return Response.json({
      refreshed: false,
      reason: "instagram not configured",
    });
  }

  try {
    const stored = await loadToken();
    if (!stored) {
      return Response.json({ refreshed: false, reason: "no token stored" });
    }
    const fresh = await refreshLongLivedToken(stored.token);
    await saveToken(fresh.token, fresh.expiresAt);
    revalidateTag("instagram", { expire: 0 });
    return Response.json({
      refreshed: true,
      expiresAt: fresh.expiresAt.toISOString(),
    });
  } catch (error) {
    console.error(
      "[instagram] token refresh failed:",
      error instanceof Error && error.message.startsWith("Instagram")
        ? error.message
        : "request failed",
    );
    return Response.json(
      { refreshed: false, reason: "refresh failed" },
      { status: 502 },
    );
  }
}
