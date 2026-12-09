import { NextResponse } from "next/server";
import {
  buildGoogleAuthorizeUrl,
  createOAuthState,
  getGoogleRedirectUri,
  getOAuthStateCookieOptions,
  GOOGLE_STATE_COOKIE,
  resolveAppBaseUrl,
} from "@/lib/google-oauth";

/**
 * GET /api/auth/google
 * Starts manual Google OAuth 2.0 Authorization Code flow:
 * 1. Generates random state & stores it in a 10-minute httpOnly cookie.
 * 2. Redirects to Google's consent URL (`openid email profile`).
 */
export async function GET(request) {
  const baseUrl = resolveAppBaseUrl(request);
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(new URL("/auth?error=google_failed", baseUrl));
  }

  const state = createOAuthState();
  const redirectUri = getGoogleRedirectUri(request);
  const authorizeUrl = buildGoogleAuthorizeUrl({ clientId, redirectUri, state });

  const response = NextResponse.redirect(authorizeUrl);
  response.cookies.set(GOOGLE_STATE_COOKIE, state, getOAuthStateCookieOptions());
  return response;
}
