import { describe, expect, it } from "vitest";
import {
  contentSecurityPolicy,
  siteHeaders,
  studioHeaders,
} from "@/lib/security/headers";

describe("security headers", () => {
  it("production CSP has no eval and locks framing, forms and plugins", () => {
    const csp = contentSecurityPolicy({ isDev: false });
    expect(csp).not.toContain("unsafe-eval");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("form-action 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("upgrade-insecure-requests");
    // No wildcard sources.
    expect(csp).not.toMatch(/\s\*(\s|;|$)/);
    expect(csp).not.toContain("https:;");
  });

  it("development CSP allows what the dev server needs", () => {
    const csp = contentSecurityPolicy({ isDev: true });
    expect(csp).toContain("'unsafe-eval'");
    expect(csp).not.toContain("upgrade-insecure-requests");
  });

  it("sends the headers of SPEC §18", () => {
    const keys = siteHeaders({ isDev: false }).map((header) => header.key);
    expect(keys).toEqual(
      expect.arrayContaining([
        "Content-Security-Policy",
        "Strict-Transport-Security",
        "X-Content-Type-Options",
        "Referrer-Policy",
        "Permissions-Policy",
      ]),
    );
    expect(
      studioHeaders().find((h) => h.key === "Content-Security-Policy")?.value,
    ).toBe("frame-ancestors 'self'");
  });
});
