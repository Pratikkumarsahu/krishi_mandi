import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import {
  AUTH_COOKIE_NAME,
  formatSafeUser,
  getAuthCookieOptions,
  signAuthToken,
  verifyPassword,
} from "@/lib/auth";
import User from "@/models/User";

/**
 * POST /api/auth/login
 * Verifies email and password against MongoDB and sets an httpOnly JWT cookie.
 */
export async function POST(request) {
  try {
    // 1. Parse request JSON safely
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
    }

    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    // 2. Validate inputs
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    // 3. Connect to MongoDB and look up user by lowercase email
    await connectDB();
    const user = await User.findOne({ email });

    if (!user) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    // 4. Verify password hash
    const isPasswordValid = await verifyPassword(password, user.passwordHash);
    if (!isPasswordValid) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    // 5. Sign a 7-day JWT and set the httpOnly cookie
    const token = signAuthToken({
      userId: user._id.toString(),
      email: user.email,
      name: user.name,
    });

    const response = NextResponse.json({ user: formatSafeUser(user) }, { status: 200 });
    response.cookies.set(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Unable to log in right now. Please try again." },
      { status: 500 }
    );
  }
}
