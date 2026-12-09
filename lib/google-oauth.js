import crypto from "crypto";

export const GOOGLE_STATE_COOKIE = "krishi_mandi_oauth_state";
export const GOOGLE_STATE_MAX_AGE_SECONDS = 60 * 10; // 10 minutes

const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_USERINFO_URL = "https://openidconnect.googleapis.com/v1/userinfo";
const REQUEST_TIMEOUT_MS = 10000;

/**
 * Resolve the application's base origin from NEXT_PUBLIC_APP_URL (with https enforced in production).
 */
export function resolveAppBaseUrl(request) {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  const fallbackOrigin = request?.url ? new URL(request.url).origin : "http://localhost:3000";

  let parsed;
  try {
    parsed = new URL(configured || fallbackOrigin);
  } catch {
    parsed = new URL(fallbackOrigin);
  }

  const isLocalHost =
    parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";

  // Enforce https redirect URIs in production deployments
  if (process.env.NODE_ENV === "production" && !isLocalHost && parsed.protocol !== "https:") {
    parsed.protocol = "https:";
  }

  return parsed.origin;
}

/**
 * Build exact Google OAuth callback URL (`<NEXT_PUBLIC_APP_URL>/api/auth/google/callback`).
 */
export function getGoogleRedirectUri(request) {
  return `${resolveAppBaseUrl(request)}/api/auth/google/callback`;
}

/**
 * Generate a cryptographically random 32-byte hex OAuth state token.
 */
export function createOAuthState() {
  return crypto.randomBytes(32).toString("hex");
}

/**
 * Constant-time check comparing callback `state` parameter against stored cookie state.
 */
export function verifyOAuthState(receivedState, storedState) {
  if (typeof receivedState !== "string" || typeof storedState !== "string") return false;
  if (!receivedState || !storedState) return false;

  const bufA = Buffer.from(receivedState, "utf8");
  const bufB = Buffer.from(storedState, "utf8");
  if (bufA.length !== bufB.length) return false;

  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Cookie options for the short-lived httpOnly OAuth CSRF state cookie.
 */
export function getOAuthStateCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: GOOGLE_STATE_MAX_AGE_SECONDS,
  };
}

/**
 * Build Google's consent URL for Authorization Code flow (`openid email profile`).
 */
export function buildGoogleAuthorizeUrl({ clientId, redirectUri, state }) {
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  });
  return `${GOOGLE_AUTH_URL}?${params.toString()}`;
}

/**
 * Exchange authorization code for Google tokens cleanly without logging secrets or tokens.
 */
export async function exchangeCodeForGoogleTokens({ code, clientId, clientSecret, redirectUri }) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const body = new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    });

    const response = await fetch(GOOGLE_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
      signal: controller.signal,
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`Google token exchange failed with status ${response.status}`);
    }

    const json = await response.json();
    if (!json?.access_token) {
      throw new Error("Google token response missing access token");
    }

    return json;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Fetch authenticated Google profile fields (`email`, `email_verified`, `name`, `picture`).
 */
export async function fetchGoogleUserInfo(accessToken) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(GOOGLE_USERINFO_URL, {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: controller.signal,
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`Google userinfo request failed with status ${response.status}`);
    }

    const profile = await response.json();
    const email = typeof profile?.email === "string" ? profile.email.trim().toLowerCase() : "";
    const emailVerified = profile?.email_verified === true;
    const rawName = typeof profile?.name === "string" ? profile.name.trim() : "";
    const picture = typeof profile?.picture === "string" ? profile.picture.trim() : null;

    return {
      email,
      emailVerified,
      name: rawName || (email ? email.split("@")[0] : "Farmer"),
      picture,
    };
  } finally {
    clearTimeout(timeout);
  }
}
