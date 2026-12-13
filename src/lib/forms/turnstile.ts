const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/**
 * Verifies a Cloudflare Turnstile token server-side (SPEC §11.1). Without a secret
 * key (local development) the check is skipped; production requires the key.
 */
export async function verifyTurnstile(
  token: string | null,
  {
    secret,
    ip,
    fetcher = fetch,
  }: { secret: string | undefined; ip?: string; fetcher?: typeof fetch },
): Promise<boolean> {
  if (!secret) return true;
  if (!token) return false;
  try {
    const body = new URLSearchParams({ secret, response: token });
    if (ip) body.set("remoteip", ip);
    const response = await fetcher(VERIFY_URL, {
      method: "POST",
      body,
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return false;
    const result = (await response.json()) as { success?: boolean };
    return result.success === true;
  } catch {
    return false;
  }
}
