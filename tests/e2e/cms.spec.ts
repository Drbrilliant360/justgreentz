import { createHmac } from "node:crypto";
import { expect, test } from "@playwright/test";

const SECRET = "e2e-test-secret"; // matches playwright.config.ts

/** Signs a body the way Sanity webhooks do: `t=<ms>,v1=<base64url HMAC-SHA256 of "t.body">`. */
function sign(body: string, secret = SECRET) {
  const timestamp = Date.now();
  const signature = createHmac("sha256", secret)
    .update(`${timestamp}.${body}`)
    .digest("base64url");
  return `t=${timestamp},v1=${signature}`;
}

const post = (body: string, signature?: string) => ({
  data: body,
  headers: {
    "content-type": "application/json",
    ...(signature ? { "sanity-webhook-signature": signature } : {}),
  },
});

test.describe("POST /api/revalidate", () => {
  test.skip(
    ({ viewport }) => (viewport?.width ?? 0) < 1024,
    "API checks run once",
  );

  test("revalidates the document type for a correctly signed request", async ({
    request,
  }) => {
    const body = JSON.stringify({ _type: "post" });
    const response = await request.post(
      "/api/revalidate",
      post(body, sign(body)),
    );
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ revalidated: true, tag: "post" });
  });

  test("rejects unsigned, wrongly signed and tampered requests", async ({
    request,
  }) => {
    const body = JSON.stringify({ _type: "post" });
    expect((await request.post("/api/revalidate", post(body))).status()).toBe(
      401,
    );
    expect(
      (
        await request.post(
          "/api/revalidate",
          post(body, sign(body, "wrong-secret")),
        )
      ).status(),
    ).toBe(401);
    const tampered = JSON.stringify({ _type: "event" });
    expect(
      (
        await request.post("/api/revalidate", post(tampered, sign(body)))
      ).status(),
    ).toBe(401);
  });

  test("rejects a signed body without a valid _type", async ({ request }) => {
    const body = JSON.stringify({ _type: "../../etc" });
    expect(
      (await request.post("/api/revalidate", post(body, sign(body)))).status(),
    ).toBe(400);
  });
});

test("Studio route is noindex and explains itself until Sanity is configured", async ({
  page,
}) => {
  await page.goto("/studio");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Studio is not configured yet",
  );
});
