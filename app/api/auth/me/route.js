import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import {
  AUTH_COOKIE_NAME,
  formatSafeUser,
  getAuthCookieOptions,
  verifyAuthToken,
} from "@/lib/auth";
import User from "@/models/User";

function unauthorizedWithClearedCookie(errorMessage) {
  const response = NextResponse.json(
    { error: errorMessage, cleared: true },
    { status: 401 }
  );
  response.cookies.set(AUTH_COOKIE_NAME, "", getAuthCookieOptions(0));
  return response;
}

/**
 * GET /api/auth/me
 * Reads and verifies the JWT cookie, then returns the current user (without passwordHash).
 * Clears any stale/orphaned session cookie immediately so middleware never diverges from DB state.
 */
export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (!token) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  try {
    const decoded = verifyAuthToken(token);
    if (!decoded?.userId) {
      return unauthorizedWithClearedCookie("Invalid or expired session.");
    }

    await connectDB();
    const user = await User.findById(decoded.userId).select("-passwordHash");

    if (!user || user.isBlocked) {
      return unauthorizedWithClearedCookie("User not found.");
    }

    return NextResponse.json({ user: formatSafeUser(user) }, { status: 200 });
  } catch (error) {
    console.error("Auth me error:", error);
    return NextResponse.json(
      { error: "Unable to verify session right now." },
      { status: 500 }
    );
  }
}
