import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

const AUTH_COOKIE_NAME = "krishi_mandi_token";
const PROTECTED_PREFIXES = ["/dashboard", "/trends", "/insights", "/planner"];

/**
 * Verify a JWT string using `jose` (works in both Edge and Node.js runtimes).
 */
async function hasValidToken(token) {
  const secret = process.env.JWT_SECRET;
  if (!token || !secret) return false;

  try {
    const encodedSecret = new TextEncoder().encode(secret);
    await jwtVerify(token, encodedSecret);
    return true;
  } catch {
    return false;
  }
}

/**
 * Next.js 16 Proxy convention (replaces deprecated `middleware.js`).
 * - Protects /dashboard, /trends, /insights (redirects unauthenticated requests to /auth).
 * - Redirects already logged-in users away from /auth to /dashboard.
 */
export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  const isAuthenticated = await hasValidToken(token);

  const isProtectedRoute = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  const isAuthRoute = pathname === "/auth" || pathname.startsWith("/auth/");

  // 1. Block unauthenticated access to protected routes
  if (isProtectedRoute && !isAuthenticated) {
    const authUrl = new URL("/auth", request.url);
    const response = NextResponse.redirect(authUrl);
    if (token) {
      // Clear stale/invalid cookie so client state stays clean
      response.cookies.delete(AUTH_COOKIE_NAME);
    }
    return response;
  }

  // 2. Redirect logged-in users away from /auth to /dashboard
  if (isAuthRoute && isAuthenticated) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/trends/:path*",
    "/insights/:path*",
    "/planner/:path*",
    "/auth/:path*",
  ],
};
