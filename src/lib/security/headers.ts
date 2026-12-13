/*
 * Security headers (SPEC §18), applied to every response by next.config.ts.
 *
 * The CSP allows inline scripts: a per-request nonce would force every page to render
 * on demand, and the site's speed on mobile data depends on pages being pre-built.
 * This is the approach Next.js documents for static sites.
 */

const TURNSTILE = "https://challenges.cloudflare.com";
const VERCEL_SCRIPTS = "https://va.vercel-scripts.com";

export function contentSecurityPolicy({ isDev }: { isDev: boolean }): string {
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": [
      "'self'",
      "'unsafe-inline'",
      // React's dev tooling needs eval; production never does.
      ...(isDev ? ["'unsafe-eval'"] : []),
      TURNSTILE,
      VERCEL_SCRIPTS,
    ],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": [
      "'self'",
      "data:",
      "blob:",
      "https://cdn.sanity.io",
      "https://*.cdninstagram.com",
      "https://*.fbcdn.net",
      "https://tile.openstreetmap.org",
    ],
    "font-src": ["'self'"],
    "connect-src": ["'self'", TURNSTILE, ...(isDev ? ["ws:"] : [])],
    "frame-src": [TURNSTILE],
    "frame-ancestors": ["'none'"],
    "form-action": ["'self'"],
    "base-uri": ["'self'"],
    "object-src": ["'none'"],
    ...(isDev ? {} : { "upgrade-insecure-requests": [] }),
  };
  return Object.entries(directives)
    .map(([name, values]) => [name, ...values].join(" "))
    .join("; ");
}

type Header = { key: string; value: string };

const baseHeaders: Header[] = [
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

/** Headers for the public site. */
export function siteHeaders(options: { isDev: boolean }): Header[] {
  return [
    ...baseHeaders,
    { key: "Content-Security-Policy", value: contentSecurityPolicy(options) },
    { key: "X-Frame-Options", value: "DENY" },
  ];
}

/**
 * Headers for Sanity Studio. The Studio is Sanity's own application and loads from
 * Sanity's services, so it gets no site CSP — only protection against being framed by
 * other sites (SPEC §18: "except /studio as needed").
 */
export function studioHeaders(): Header[] {
  return [
    ...baseHeaders,
    { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
    { key: "X-Frame-Options", value: "SAMEORIGIN" },
  ];
}
