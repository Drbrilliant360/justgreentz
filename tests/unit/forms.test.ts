import { describe, expect, it } from "vitest";
import {
  checkRateLimit,
  memoryStore,
  RATE_LIMIT_MAX,
  RATE_LIMIT_WINDOW_MS,
  rateLimitKey,
} from "@/lib/security/rate-limit";
import {
  CONFIRM_TOKEN_TTL_MS,
  createToken,
  hashToken,
  isTokenExpired,
  safeEqual,
} from "@/lib/forms/tokens";
import { verifyTurnstile } from "@/lib/security/turnstile";
import { formDataToObject } from "@/lib/validation/common";
import { contactSchema } from "@/lib/validation/contact";
import { newsletterSchema } from "@/lib/validation/newsletter";
import { partnerSchema } from "@/lib/validation/partner";
import { volunteerSchema, volunteerShape } from "@/lib/validation/volunteer";

const codes = (result: {
  success: boolean;
  error?: { issues: { path: PropertyKey[]; message: string }[] };
}) =>
  // The first message per field is the one people see.
  Object.fromEntries(
    [...(result.error?.issues ?? [])]
      .reverse()
      .map((issue) => [String(issue.path[0]), issue.message]),
  );

const volunteer = {
  fullName: "Asha Juma",
  phone: "0712 345 678",
  email: "",
  ageRange: "18_24",
  guardianName: "",
  guardianPhone: "",
  region: "Dar es Salaam",
  institution: "",
  interests: ["events_cleanups", "climate-education"],
  availability: ["weekends"],
  skills: "",
  howHeard: "",
  whatsappOptIn: true,
  privacyConsent: true,
};

describe("volunteer schema", () => {
  it("accepts a valid sign-up and normalises the phone number", () => {
    const result = volunteerSchema.parse(volunteer);
    expect(result.phone).toBe("+255712345678");
    expect(result.email).toBeUndefined();
    expect(result.howHeard).toBeUndefined();
    expect(result.locale).toBe("en");
  });

  it("requires name, phone, age, region, interests, availability and consent", () => {
    const result = volunteerSchema.safeParse({
      ...volunteer,
      fullName: " ",
      phone: "12345",
      ageRange: "",
      region: "Atlantis",
      interests: [],
      availability: [],
      privacyConsent: false,
    });
    expect(codes(result)).toEqual({
      fullName: "required",
      phone: "phone",
      ageRange: "choose",
      region: "choose",
      interests: "chooseOne",
      availability: "chooseOne",
      privacyConsent: "consent",
    });
  });

  it("requires guardian details for under-18s and normalises the guardian phone", () => {
    const missing = volunteerSchema.safeParse({
      ...volunteer,
      ageRange: "under_18",
    });
    expect(codes(missing)).toEqual({
      guardianName: "guardianRequired",
      guardianPhone: "guardianRequired",
    });

    const badPhone = volunteerSchema.safeParse({
      ...volunteer,
      ageRange: "under_18",
      guardianName: "Mama Asha",
      guardianPhone: "999",
    });
    expect(codes(badPhone)).toEqual({ guardianPhone: "phone" });

    const ok = volunteerSchema.parse({
      ...volunteer,
      ageRange: "under_18",
      guardianName: "Mama Asha",
      guardianPhone: "255754000111",
    });
    expect(ok.guardianPhone).toBe("+255754000111");
  });

  it("drops guardian details for adults", () => {
    const result = volunteerSchema.parse({
      ...volunteer,
      guardianName: "Someone",
      guardianPhone: "0754000111",
    });
    expect(result.guardianName).toBeUndefined();
    expect(result.guardianPhone).toBeUndefined();
  });

  it("limits skills to 500 characters and rejects odd interest values", () => {
    const result = volunteerSchema.safeParse({
      ...volunteer,
      skills: "x".repeat(501),
      interests: ["<script>"],
    });
    expect(codes(result)).toEqual({
      skills: "tooLong:500",
      interests: "invalid",
    });
  });

  it("parses a browser form submission", () => {
    const formData = new FormData();
    for (const [key, value] of Object.entries(volunteer)) {
      if (Array.isArray(value)) value.forEach((v) => formData.append(key, v));
      else if (typeof value === "boolean") {
        if (value) formData.set(key, "on");
      } else formData.set(key, value);
    }
    formData.set("locale", "sw");
    formData.set("website", "");
    const result = volunteerSchema.parse(
      formDataToObject(formData, volunteerShape),
    );
    expect(result.interests).toEqual(["events_cleanups", "climate-education"]);
    expect(result.whatsappOptIn).toBe(true);
    expect(result.locale).toBe("sw");
  });

  it("treats an unticked consent box as not given", () => {
    const formData = new FormData();
    formData.set("fullName", "Asha Juma");
    const raw = formDataToObject(formData, volunteerShape);
    expect(raw.privacyConsent).toBe(false);
    expect(raw.interests).toEqual([]);
  });
});

describe("partner schema", () => {
  const partner = {
    organizationName: "Example School",
    contactName: "John Doe",
    role: "",
    email: " John@Example.org ",
    phone: "",
    orgType: "school_university",
    interests: ["school_programme"],
    message: "We would like to host an awareness session.",
    privacyConsent: true,
  };

  it("accepts a valid inquiry and lower-cases the email", () => {
    const result = partnerSchema.parse(partner);
    expect(result.email).toBe("john@example.org");
    expect(result.phone).toBeUndefined();
  });

  it("enforces message length, email, type and interests", () => {
    const result = partnerSchema.safeParse({
      ...partner,
      email: "not-an-email",
      orgType: "bank",
      interests: ["funding"],
      message: "Too short",
    });
    expect(codes(result)).toEqual({
      email: "email",
      orgType: "choose",
      interests: "invalid",
      message: "tooShort:20",
    });
  });
});

describe("contact schema", () => {
  const contact = {
    name: "Asha Juma",
    email: "asha@example.org",
    phone: "+255 712 345 678",
    subject: "school_visit",
    message: "Could you visit our school?",
    privacyConsent: true,
  };

  it("accepts a valid message", () => {
    expect(contactSchema.parse(contact).phone).toBe("+255712345678");
  });

  it("rejects a short message, bad optional phone and missing consent", () => {
    const result = contactSchema.safeParse({
      ...contact,
      phone: "0812345678",
      subject: "",
      message: "Hi",
      privacyConsent: false,
    });
    expect(codes(result)).toEqual({
      phone: "phone",
      subject: "choose",
      message: "tooShort:10",
      privacyConsent: "consent",
    });
  });

  it("caps the message at 2000 characters", () => {
    const result = contactSchema.safeParse({
      ...contact,
      message: "x".repeat(2001),
    });
    expect(codes(result)).toEqual({ message: "tooLong:2000" });
  });
});

describe("newsletter schema", () => {
  it("normalises the address and rejects invalid ones", () => {
    expect(newsletterSchema.parse({ email: " A@B.org " }).email).toBe(
      "a@b.org",
    );
    expect(newsletterSchema.safeParse({ email: "nope" }).success).toBe(false);
    expect(newsletterSchema.safeParse({}).success).toBe(false);
  });
});

describe("rate limiter", () => {
  it("allows 5 submissions in 10 minutes and blocks the 6th", async () => {
    const store = memoryStore();
    const start = new Date("2026-12-13T09:00:00Z");
    for (let i = 0; i < RATE_LIMIT_MAX; i++) {
      expect(await checkRateLimit(store, "k", start)).toBe(true);
    }
    expect(await checkRateLimit(store, "k", start)).toBe(false);
    const stillInside = new Date(start.getTime() + RATE_LIMIT_WINDOW_MS - 1);
    expect(await checkRateLimit(store, "k", stillInside)).toBe(false);
  });

  it("starts a new window after 10 minutes", async () => {
    const store = memoryStore();
    const start = new Date("2026-12-13T09:00:00Z");
    for (let i = 0; i < 6; i++) await checkRateLimit(store, "k", start);
    const later = new Date(start.getTime() + RATE_LIMIT_WINDOW_MS);
    expect(await checkRateLimit(store, "k", later)).toBe(true);
  });

  it("counts each IP and each form separately", async () => {
    const store = memoryStore();
    const a = rateLimitKey("salt", "203.0.113.1", "contact");
    const b = rateLimitKey("salt", "203.0.113.2", "contact");
    const c = rateLimitKey("salt", "203.0.113.1", "volunteer");
    for (let i = 0; i < 6; i++) await checkRateLimit(store, a);
    expect(await checkRateLimit(store, b)).toBe(true);
    expect(await checkRateLimit(store, c)).toBe(true);
  });

  it("never exposes the IP in the stored key, and depends on the salt", () => {
    const key = rateLimitKey("salt", "203.0.113.1", "contact");
    expect(key).toMatch(/^[0-9a-f]{64}$/);
    expect(key).not.toContain("203.0.113.1");
    expect(rateLimitKey("other", "203.0.113.1", "contact")).not.toBe(key);
  });
});

describe("tokens", () => {
  it("creates unique tokens and stores only a hash", () => {
    const a = createToken();
    const b = createToken();
    expect(a).not.toBe(b);
    expect(a.length).toBeGreaterThanOrEqual(43);
    expect(hashToken(a)).toMatch(/^[0-9a-f]{64}$/);
    expect(hashToken(a)).not.toContain(a);
    expect(hashToken(a)).toBe(hashToken(a));
    expect(hashToken(a)).not.toBe(hashToken(b));
  });

  it("expires confirmation tokens after 72 hours", () => {
    const now = Date.parse("2026-12-13T09:00:00Z");
    const token = createToken(CONFIRM_TOKEN_TTL_MS, now);
    expect(isTokenExpired(token, now)).toBe(false);
    expect(isTokenExpired(token, now + CONFIRM_TOKEN_TTL_MS - 1)).toBe(false);
    expect(isTokenExpired(token, now + CONFIRM_TOKEN_TTL_MS)).toBe(true);
  });

  it("treats malformed tokens as expired, and edits change the hash", () => {
    expect(isTokenExpired("garbage")).toBe(true);
    expect(isTokenExpired(".abc")).toBe(true);
    const token = createToken(CONFIRM_TOKEN_TTL_MS);
    const extended = `zzzzzzzzzz.${token.split(".")[1]}`;
    expect(hashToken(extended)).not.toBe(hashToken(token));
  });

  it("compares secrets in constant time", () => {
    expect(safeEqual("abc", "abc")).toBe(true);
    expect(safeEqual("abc", "abd")).toBe(false);
    expect(safeEqual("abc", "abcd")).toBe(false);
  });
});

describe("turnstile verification", () => {
  const respond = (body: unknown, ok = true) =>
    (() =>
      Promise.resolve(
        new Response(JSON.stringify(body), { status: ok ? 200 : 500 }),
      )) as unknown as typeof fetch;

  it("is skipped when no secret is configured (local development)", async () => {
    expect(await verifyTurnstile(null, { secret: undefined })).toBe(true);
  });

  it("rejects a missing token without calling Cloudflare", async () => {
    let called = false;
    const fetcher = (() => {
      called = true;
      return Promise.resolve(new Response("{}"));
    }) as unknown as typeof fetch;
    expect(await verifyTurnstile(null, { secret: "s", fetcher })).toBe(false);
    expect(called).toBe(false);
  });

  it("accepts only an explicit success from Cloudflare", async () => {
    const opts = (fetcher: typeof fetch) => ({ secret: "s", fetcher });
    expect(await verifyTurnstile("t", opts(respond({ success: true })))).toBe(
      true,
    );
    expect(await verifyTurnstile("t", opts(respond({ success: false })))).toBe(
      false,
    );
    expect(await verifyTurnstile("t", opts(respond({}, false)))).toBe(false);
    const failing = (() =>
      Promise.reject(new Error("network"))) as unknown as typeof fetch;
    expect(await verifyTurnstile("t", opts(failing))).toBe(false);
  });
});
