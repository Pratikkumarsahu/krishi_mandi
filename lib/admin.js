import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { AUTH_COOKIE_NAME, verifyAuthToken } from "@/lib/auth";
import User from "@/models/User";

/**
 * Verify that the incoming request belongs to a real, non-blocked database user
 * whose role is currently "admin".
 * Always returns `{ adminUser }` or `{ errorResponse }`.
 */
export async function requireAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (!token) {
    return {
      errorResponse: NextResponse.json({ error: "Authentication required." }, { status: 401 }),
    };
  }

  const decoded = verifyAuthToken(token);
  if (!decoded?.userId) {
    return {
      errorResponse: NextResponse.json({ error: "Invalid or expired session." }, { status: 401 }),
    };
  }

  try {
    await connectDB();
    const dbUser = await User.findById(decoded.userId)
      .select("-passwordHash -__v")
      .lean();

    if (!dbUser) {
      return {
        errorResponse: NextResponse.json({ error: "Authentication required." }, { status: 401 }),
      };
    }

    if (dbUser.isBlocked || dbUser.role !== "admin") {
      return {
        errorResponse: NextResponse.json({ error: "Admin access required." }, { status: 403 }),
      };
    }

    return {
      adminUser: {
        id: dbUser._id.toString(),
        name: dbUser.name,
        email: dbUser.email,
        role: dbUser.role,
      },
    };
  } catch (error) {
    console.error("Admin session check failed:", error);
    return {
      errorResponse: NextResponse.json(
        { error: "Unable to verify admin session right now." },
        { status: 500 }
      ),
    };
  }
}

/**
 * Escape special RegExp characters in user-supplied search strings safely.
 */
export function escapeRegex(value) {
  return String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Format a safe CSV cell value with double-quote escaping and spreadsheet formula neutralization.
 */
export function formatCsvCell(value) {
  if (value === null || value === undefined) return '""';
  let str = String(value).replace(/\r?\n|\r/g, " ");
  // Prevent CSV formula execution if opened in Excel/Sheets
  if (/^[=+\-@\t]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

/**
 * Strip any sensitive user properties and return explicit safe admin DTO fields.
 */
export function toSafeAdminUserDto(doc, counts = {}) {
  return {
    id: doc._id.toString(),
    name: doc.name || "",
    email: doc.email || "",
    avatar: doc.avatar || null,
    authProvider: doc.authProvider || "credentials",
    googleLinked: Boolean(doc.googleLinked || doc.authProvider === "google"),
    emailVerified: Boolean(doc.emailVerified),
    role: doc.role || "farmer",
    isBlocked: Boolean(doc.isBlocked),
    createdAt: doc.createdAt || null,
    lastLoginAt: doc.lastLoginAt || null,
    loginCount: Number(doc.loginCount || 0),
    searchCount: Number(counts.searchCount || 0),
    planCount: Number(counts.planCount || 0),
  };
}
