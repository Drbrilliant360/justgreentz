import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { parseBody } from "next-sanity/webhook";

/**
 * Sanity webhook (SPEC §9.4): on create/update/delete, Sanity POSTs `{ _type }` signed
 * with SANITY_REVALIDATE_SECRET and every query tagged with that type is refreshed.
 */
export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    return NextResponse.json(
      { message: "Revalidation is not configured" },
      { status: 503 },
    );
  }

  const { isValidSignature, body } = await parseBody<{ _type?: unknown }>(
    request,
    secret,
  );
  if (!isValidSignature) {
    return NextResponse.json({ message: "Invalid signature" }, { status: 401 });
  }
  if (
    typeof body?._type !== "string" ||
    !/^[a-zA-Z][\w.]{0,63}$/.test(body._type)
  ) {
    return NextResponse.json(
      { message: "Missing or invalid _type" },
      { status: 400 },
    );
  }

  // Expire immediately so the next visitor gets the edit (target: live within 60 s).
  revalidateTag(body._type, { expire: 0 });
  return NextResponse.json({ revalidated: true, tag: body._type });
}
