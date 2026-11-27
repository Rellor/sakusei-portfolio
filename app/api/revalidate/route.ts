import { revalidatePath } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";

/**
 * Called by a Sanity webhook whenever content is published, so changes go live
 * right away instead of after the 60-second refresh. Optional: without the
 * webhook the site still updates on its own within about a minute.
 *
 * Setup: set SANITY_REVALIDATE_SECRET in the hosting environment and create a
 * webhook in sanity.io/manage → API → Webhooks pointing at
 * https://<site>/api/revalidate with the same secret (trigger on create,
 * update and delete; no filter or projection needed).
 */
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    return NextResponse.json({ message: "Revalidation is not configured" }, { status: 501 });
  }

  try {
    const { isValidSignature } = await parseBody(req, secret, true);
    if (!isValidSignature) {
      return NextResponse.json({ message: "Invalid signature" }, { status: 401 });
    }

    // Page text, menu and footer are shared by every page, so refresh them all.
    revalidatePath("/[lang]", "layout");
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ revalidated: true });
  } catch (error) {
    console.error("Revalidation webhook failed:", error);
    return NextResponse.json({ message: "Error revalidating" }, { status: 500 });
  }
}
