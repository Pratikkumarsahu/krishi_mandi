import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import {
  AUTH_COOKIE_NAME,
  formatSafeUser,
  getAuthCookieOptions,
  hashPassword,
  recordLoginLog,
  resolveVerifiedRole,
  signAuthToken,
} from "@/lib/auth";
import { verifyStoredOtp } from "@/lib/otp";
import User from "@/models/User";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST /api/auth/reset-password
 * Body: { email, otp, newPassword }
 * Verifies the 6-digit reset OTP, saves the new bcrypt password hash (allowing
 * both credentials and Google-only users to set or reset a password), marks email
 * verified, logs the login, and sets the httpOnly JWT cookie.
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
    const newPassword = typeof body?.newPassword === "string" ? body.newPassword : "";

    if (!email || !EMAIL_REGEX.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    if (!/^\d{6}$/.test(otp)) {
      return NextResponse.json(
        { error: "Please enter a valid 6-digit verification code." },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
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

    // Enforce attempts limit, expiry, and bcrypt OTP comparison
    const result = await verifyStoredOtp(email, otp, "reset-password");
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

    // Set/replace password hash (preserves authProvider / googleLinked so both login methods work)
    user.passwordHash = await hashPassword(newPassword);
    user.emailVerified = true;
    user.role = resolveVerifiedRole(user.email, user.role);
    user.lastLoginAt = new Date();
    user.loginCount = (user.loginCount || 0) + 1;
    await user.save();

    await recordLoginLog(request, user._id, "otp");

    const token = signAuthToken({
      userId: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role || "farmer",
    });

    const response = NextResponse.json(
      {
        reset: true,
        user: formatSafeUser(user),
      },
      { status: 200 }
    );
    response.cookies.set(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
    return response;
  } catch (error) {
    console.error("Reset password error:", error);
    return NextResponse.json(
      { error: "Unable to reset password right now. Please try again." },
      { status: 500 }
    );
  }
}
