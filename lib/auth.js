import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

// Cookie name used to store the signed JWT session token
export const AUTH_COOKIE_NAME = "krishi_mandi_token";

// 7 days in seconds
export const TOKEN_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

/**
 * Read JWT_SECRET from environment variables.
 */
function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("Please define the JWT_SECRET environment variable in .env.local");
  }
  return secret;
}

/**
 * Hash a plain-text password using bcryptjs (10 salt rounds).
 */
export async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

/**
 * Compare a plain-text password against a stored bcrypt hash.
 */
export async function verifyPassword(password, passwordHash) {
  return bcrypt.compare(password, passwordHash);
}

/**
 * Sign a JWT payload with a 7-day expiry (Node.js API routes).
 */
export function signAuthToken(payload) {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: "7d" });
}

/**
 * Verify a JWT string and return its decoded payload, or null if invalid/expired.
 */
export function verifyAuthToken(token) {
  try {
    return jwt.verify(token, getJwtSecret());
  } catch {
    return null;
  }
}

/**
 * Shared cookie options for httpOnly JWT auth cookies.
 */
export function getAuthCookieOptions(maxAge = TOKEN_MAX_AGE_SECONDS) {
  return {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge,
  };
}

/**
 * Format a Mongoose User document for safe API responses (never include passwordHash).
 */
export function formatSafeUser(userDoc) {
  return {
    id: userDoc._id.toString(),
    name: userDoc.name,
    email: userDoc.email,
    avatar: userDoc.avatar || null,
    role: userDoc.role || "farmer",
    emailVerified: Boolean(userDoc.emailVerified),
    authProvider: userDoc.authProvider || "credentials",
    googleLinked: Boolean(userDoc.googleLinked || userDoc.authProvider === "google"),
    createdAt: userDoc.createdAt,
  };
}

/**
 * Read and verify the current user's JWT from the httpOnly cookie and verify
 * the user still exists and is not blocked in MongoDB.
 */
export async function getAuthenticatedUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;

  const decoded = verifyAuthToken(token);
  if (!decoded?.userId) return null;

  try {
    await connectDB();
    const userDoc = await User.findById(decoded.userId)
      .select("_id email name role isBlocked")
      .lean();

    if (!userDoc || userDoc.isBlocked) return null;

    return {
      userId: userDoc._id.toString(),
      email: userDoc.email,
      name: userDoc.name,
      role: userDoc.role || decoded.role || "farmer",
    };
  } catch {
    return null;
  }
}
