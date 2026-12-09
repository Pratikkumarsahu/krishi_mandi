import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import LoginLog from "@/models/LoginLog";

/**
 * GET /api/admin/logins?page&limit&method
 * Returns paginated recent login activity logs joined cleanly with safe user profile fields.
 */
export async function GET(request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "15", 10) || 15));
    const method = (searchParams.get("method") || "all").trim();

    const query = {};
    if (["credentials", "google", "otp"].includes(method)) {
      query.method = method;
    }

    const [total, rawLogs] = await Promise.all([
      LoginLog.countDocuments(query),
      LoginLog.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate("userId", "name email avatar role")
        .lean(),
    ]);

    const logs = rawLogs.map((log) => {
      const userObj = log.userId && typeof log.userId === "object" ? log.userId : null;
      return {
        id: log._id.toString(),
        userId: userObj?._id ? userObj._id.toString() : null,
        userName: userObj?.name || "Deleted user",
        userEmail: userObj?.email || "",
        userAvatar: userObj?.avatar || null,
        userRole: userObj?.role || "farmer",
        method: log.method,
        ip: log.ip || "unknown",
        userAgent: log.userAgent || "",
        createdAt: log.createdAt,
      };
    });

    return NextResponse.json(
      {
        logs,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / limit)),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Admin logins error:", error);
    return NextResponse.json(
      { error: "Unable to load login activity right now." },
      { status: 500 }
    );
  }
}
