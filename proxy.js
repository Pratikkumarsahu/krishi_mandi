import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

const AUTH_COOKIE_NAME = "krishi_mandi_token";
const PROTECTED_PREFIXES = ["/dashboard", "/trends", "/insights", "/planner"];

/**
 * Verify a JWT string using `jose` and return `{ valid, role, userId }`
 * (works in both Edge and Node.js runtimes).
 */
async function readTokenSession(token) {
  const secret = process.env.JWT_SECRET;
  if (!token || !secret) return { valid: false, role: null, userId: null };

  try {
    const encodedSecret = new TextEncoder().encode(secret);
    const { payload } = await jwtVerify(token, encodedSecret);
    return {
      valid: true,
      role: typeof payload?.role === "string" ? payload.role : "farmer",
      userId: typeof payload?.userId === "string" ? payload.userId : null,
    };
  } catch {
    return { valid: false, role: null, userId: null };
  }
}

/**
 * Next.js 16 Proxy convention (replaces deprecated `middleware.js`).
 * - Verifies session token and reads user role from payload.
 * - Protects /dashboard, /trends, /insights, /planner (redirects unauthenticated requests to /auth).
 * - Redirects already logged-in users away from /auth to /dashboard.
 */
export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  const session = await readTokenSession(token);
  const isAuthenticated = session.valid;

  const isProtectedRoute = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  const isAuthRoute = pathname === "/auth" || pathname.startsWith("/auth/");

  // 1. Block unauthenticated access to protected routes
  if (isProtectedRoute && !isAuthenticated) {
    const authUrl = new URL("/auth", request.url);
    const response = NextResponse.redirect(authUrl);
    if (token) {
      response.cookies.delete(AUTH_COOKIE_NAME);
    }
    return response;
  }

  // 2. Redirect logged-in users away from /auth to /dashboard
  if (isAuthRoute && isAuthenticated) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // 3. Forward verified role metadata cleanly to downstream Server Components / routes
  const requestHeaders = new Headers(request.headers);
  if (isAuthenticated && session.role) {
    requestHeaders.set("x-user-role", session.role);
  } else {
    requestHeaders.delete("x-user-role");
  }

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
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
