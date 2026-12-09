import { NextResponse } from "next/server";
import { escapeRegex, requireAdmin, toSafeAdminUserDto } from "@/lib/admin";
import Plan from "@/models/Plan";
import Search from "@/models/Search";
import User from "@/models/User";

const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  lastLogin: { lastLoginAt: -1, createdAt: -1 },
  logins: { loginCount: -1, createdAt: -1 },
  name: { name: 1, createdAt: -1 },
};

/**
 * GET /api/admin/users?page&limit&search&status&provider&role&sort
 * Protected admin endpoint returning paginated, filtered user records with search/plan counts.
 */
export async function GET(request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "10", 10) || 10));
    const search = (searchParams.get("search") || "").trim();
    const status = (searchParams.get("status") || "all").trim();
    const provider = (searchParams.get("provider") || "all").trim();
    const role = (searchParams.get("role") || "all").trim();
    const sortKey = (searchParams.get("sort") || "newest").trim();

    const query = {};

    if (search) {
      const safeRegex = new RegExp(escapeRegex(search), "i");
      query.$or = [{ name: safeRegex }, { email: safeRegex }];
    }

    if (status === "verified") {
      query.emailVerified = true;
    } else if (status === "unverified") {
      query.emailVerified = false;
    } else if (status === "blocked") {
      query.isBlocked = true;
    } else if (status === "active") {
      query.isBlocked = false;
    }

    if (provider === "google" || provider === "credentials") {
      query.authProvider = provider;
    }

    if (role === "farmer" || role === "admin") {
      query.role = role;
    }

    const sortSpec = SORT_OPTIONS[sortKey] || SORT_OPTIONS.newest;

    const [total, userDocs] = await Promise.all([
      User.countDocuments(query),
      User.find(query)
        .select("-passwordHash -__v")
        .sort(sortSpec)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
    ]);

    const userIds = userDocs.map((u) => u._id);

    const [searchCountsRaw, planCountsRaw] =
      userIds.length > 0
        ? await Promise.all([
            Search.aggregate([
              { $match: { userId: { $in: userIds } } },
              { $group: { _id: "$userId", count: { $sum: 1 } } },
            ]),
            Plan.aggregate([
              { $match: { userId: { $in: userIds } } },
              { $group: { _id: "$userId", count: { $sum: 1 } } },
            ]),
          ])
        : [[], []];

    const searchCountMap = new Map(searchCountsRaw.map((c) => [c._id.toString(), c.count]));
    const planCountMap = new Map(planCountsRaw.map((c) => [c._id.toString(), c.count]));

    const users = userDocs.map((doc) => {
      const idStr = doc._id.toString();
      return toSafeAdminUserDto(doc, {
        searchCount: searchCountMap.get(idStr) || 0,
        planCount: planCountMap.get(idStr) || 0,
      });
    });

    return NextResponse.json(
      {
        users,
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
    console.error("Admin users list error:", error);
    return NextResponse.json(
      { error: "Unable to load users right now." },
      { status: 500 }
    );
  }
}
