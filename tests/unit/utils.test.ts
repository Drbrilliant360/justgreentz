import { describe, expect, it } from "vitest";
import { isActivePath } from "@/lib/constants/navigation";
import { regions } from "@/lib/constants/regions";
import { parseEnv } from "@/lib/env";
import { cn, formatDate, formatDateTime } from "@/lib/utils";

describe("cn", () => {
  it("merges conflicting Tailwind classes", () => {
    expect(cn("px-2", false && "hidden", "px-4")).toBe("px-4");
  });
});

describe("date formatting", () => {
  it("always renders in East Africa Time", () => {
    // 22:30 UTC on the 12th is 01:30 on the 13th in Dar es Salaam.
    const date = "2026-12-12T22:30:00Z";
    expect(formatDate(date, "en")).toBe("13 Dec 2026");
    expect(formatDateTime(date, "en")).toBe("13 Dec 2026, 01:30 EAT");
  });
});

describe("regions", () => {
  it("has 26 mainland + 5 Zanzibar regions + outside Tanzania", () => {
    expect(regions).toHaveLength(32);
    expect(new Set(regions).size).toBe(32);
  });
});

describe("isActivePath", () => {
  it("matches exact and nested paths, but home only exactly", () => {
    expect(isActivePath("/", "/")).toBe(true);
    expect(isActivePath("/about", "/")).toBe(false);
    expect(isActivePath("/news/a-story", "/news")).toBe(true);
    expect(isActivePath("/newsletter", "/news")).toBe(false);
  });
});

describe("parseEnv", () => {
  it("falls back to localhost outside production", () => {
    expect(parseEnv({}).NEXT_PUBLIC_SITE_URL).toBe("http://localhost:3000");
  });
  it("rejects an invalid site URL with a readable message", () => {
    expect(() => parseEnv({ NEXT_PUBLIC_SITE_URL: "not a url" })).toThrow(
      /NEXT_PUBLIC_SITE_URL/,
    );
  });
});
