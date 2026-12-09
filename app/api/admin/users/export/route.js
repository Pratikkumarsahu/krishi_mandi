import { NextResponse } from "next/server";
import { formatCsvCell, requireAdmin } from "@/lib/admin";
import Plan from "@/models/Plan";
import Search from "@/models/Search";
import User from "@/models/User";

/**
 * GET /api/admin/users/export
 * Downloads a safe CSV export of registered users (excludes passwordHash, OTPs, and tokens).
 */
export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const [users, searchCountsRaw, planCountsRaw] = await Promise.all([
      User.find({}).select("-passwordHash -__v").sort({ createdAt: -1 }).lean(),
      Search.aggregate([{ $group: { _id: "$userId", count: { $sum: 1 } } }]),
      Plan.aggregate([{ $group: { _id: "$userId", count: { $sum: 1 } } }]),
    ]);

    const searchMap = new Map(searchCountsRaw.map((s) => [s._id.toString(), s.count]));
    const planMap = new Map(planCountsRaw.map((p) => [p._id.toString(), p.count]));

    const header = [
      "ID",
      "Name",
      "Email",
      "Auth Provider",
      "Email Verified",
      "Role",
      "Blocked",
      "Joined At",
      "Last Login At",
      "Login Count",
      "Search Count",
      "Plan Count",
    ]
      .map(formatCsvCell)
      .join(",");

    const rows = users.map((u) => {
      const idStr = u._id.toString();
      return [
        idStr,
        u.name || "",
        u.email || "",
        u.authProvider || "credentials",
        Boolean(u.emailVerified),
        u.role || "farmer",
        Boolean(u.isBlocked),
        u.createdAt ? new Date(u.createdAt).toISOString() : "",
        u.lastLoginAt ? new Date(u.lastLoginAt).toISOString() : "",
        Number(u.loginCount || 0),
        searchMap.get(idStr) || 0,
        planMap.get(idStr) || 0,
      ]
        .map(formatCsvCell)
        .join(",");
    });

    const csvContent = `${[header, ...rows].join("\r\n")}\r\n`;

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="krishi-mandi-users.csv"',
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Admin CSV export error:", error);
    return NextResponse.json(
      { error: "Unable to export users CSV right now." },
      { status: 500 }
    );
  }
}
