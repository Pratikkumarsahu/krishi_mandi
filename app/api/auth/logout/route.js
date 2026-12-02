import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, getAuthCookieOptions } from "@/lib/auth";

/**
 * POST /api/auth/logout
 * Clears the httpOnly JWT session cookie.
 */
export async function POST() {
  const response = NextResponse.json({ message: "Logged out successfully." }, { status: 200 });
  response.cookies.set(AUTH_COOKIE_NAME, "", getAuthCookieOptions(0));
  return response;
}
