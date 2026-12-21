import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getAuthFromCookies, verifyOwnerAccess } from "@/lib/auth";
import { SITE_URL } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function POST() {
  const auth = getAuthFromCookies(await cookies());
  if (!auth || !(await verifyOwnerAccess(auth.slug))) {
    return NextResponse.redirect(new URL("/owner/login", SITE_URL), 303);
  }

  // Both markets use this route. Each project supplies its own registry slug.
  const url = new URL("/api/owner-entry", process.env.BILLING_SERVICE_URL!);
  url.search = new URLSearchParams({
    vertical: process.env.BILLING_VERTICAL_SLUG!,
    slug: auth.slug,
    token: auth.token,
  }).toString();
  return NextResponse.redirect(url, 303);
}
