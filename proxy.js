import { NextResponse } from "next/server";

/**
 * Next.js 16 Proxy convention (replaces deprecated middleware.js).
 * Pass-through scaffold ready for JWT cookie checks on protected dashboard routes.
 */
export function proxy() {
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
