import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { parseBody } from "next-sanity/webhook";

const CONTENT_TYPES = ["landingPage", "post"];

/** Called by a Sanity webhook on publish. Clears cached content so the next visit is fresh. */
export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) return Response.json({ message: "SANITY_REVALIDATE_SECRET is not set" }, { status: 500 });

  const { isValidSignature, body } = await parseBody<{ _type?: string }>(request, secret);
  if (!isValidSignature) return Response.json({ message: "Invalid signature" }, { status: 401 });
  if (!body?._type || !CONTENT_TYPES.includes(body._type)) {
    return Response.json({ message: "Nothing to revalidate" }, { status: 400 });
  }

  // Expire at once: an editor who just hit Publish expects to see the change on the next load.
  revalidateTag(body._type, { expire: 0 });
  return Response.json({ revalidated: body._type });
}
