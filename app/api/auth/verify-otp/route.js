import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import {
  AUTH_COOKIE_NAME,
  formatSafeUser,
  getAuthCookieOptions,
  recordLoginLog,
  resolveVerifiedRole,
  signAuthToken,
} from "@/lib/auth";
import { verifyStoredOtp } from "@/lib/otp";
import User from "@/models/User";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST /api/auth/verify-otp
 * Body: { email, otp }
 * Verifies the 6-digit OTP against bcrypt hash, marks emailVerified: true,
 * deletes the OTP, updates login metrics, and sets the httpOnly JWT session cookie.
 */
export async function POST(request) {
  try {
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
    }

    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const otp = typeof body?.otp === "string" ? body.otp.trim() : "";

    if (!email || !EMAIL_REGEX.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    if (!/^\d{6}$/.test(otp)) {
      return NextResponse.json(
        { error: "Please enter a valid 6-digit verification code." },
        { status: 400 }
      );
    }

    await connectDB();
    const user = await User.findOne({ email });

    if (!user) {
      return NextResponse.json(
        { error: "Verification code expired or not found. Please request a new code." },
        { status: 400 }
      );
    }

    if (user.isBlocked) {
      return NextResponse.json(
        { error: "Your account has been blocked. Please contact support." },
        { status: 403 }
      );
    }

    // Enforce attempts limit, expiry, and bcrypt comparison
    const result = await verifyStoredOtp(email, otp, "verify-email");
    if (!result.valid) {
      return NextResponse.json(
        {
          error: result.error,
          reason: result.reason,
          attemptsLeft: result.attemptsLeft,
        },
        { status: 400 }
      );
    }

    // Mark user verified, assign admin if listed in ADMIN_EMAILS, and record login stats
    user.emailVerified = true;
    user.role = resolveVerifiedRole(user.email, user.role);
    user.lastLoginAt = new Date();
    user.loginCount = (user.loginCount || 0) + 1;
    await user.save();

    await recordLoginLog(request, user._id, "otp");

    // Sign 7-day JWT including role in payload and set cookie
    const token = signAuthToken({
      userId: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role || "farmer",
    });

    const response = NextResponse.json(
      {
        verified: true,
        user: formatSafeUser(user),
      },
      { status: 200 }
    );
    response.cookies.set(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
    return response;
  } catch (error) {
    console.error("Verify OTP error:", error);
    return NextResponse.json(
      { error: "Unable to verify code right now. Please try again." },
      { status: 500 }
    );
  }
}
