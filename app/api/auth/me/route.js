import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { AUTH_COOKIE_NAME, formatSafeUser, verifyAuthToken } from "@/lib/auth";
import User from "@/models/User";

/**
 * GET /api/auth/me
 * Reads and verifies the JWT cookie, then returns the current user (without passwordHash).
 */
export async function GET() {
  // 1. Read the session cookie outside try/catch so Next.js detects dynamic rendering cleanly
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (!token) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  try {
    // 2. Verify the JWT token
    const decoded = verifyAuthToken(token);
    if (!decoded?.userId) {
      return NextResponse.json({ error: "Invalid or expired session." }, { status: 401 });
    }

    // 3. Load user from MongoDB, explicitly excluding passwordHash
    await connectDB();
    const user = await User.findById(decoded.userId).select("-passwordHash");

    if (!user || user.isBlocked) {
      return NextResponse.json({ error: "User not found." }, { status: 401 });
    }

    // 4. Return safe user fields (includes role & emailVerified via formatSafeUser)
    return NextResponse.json({ user: formatSafeUser(user) }, { status: 200 });
  } catch (error) {
    console.error("Auth me error:", error);
    return NextResponse.json(
      { error: "Unable to verify session right now." },
      { status: 500 }
    );
  }
}
