import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireAdmin, toSafeAdminUserDto } from "@/lib/admin";
import LoginLog from "@/models/LoginLog";
import Otp, { OtpRequestLog } from "@/models/Otp";
import Plan from "@/models/Plan";
import Search from "@/models/Search";
import User from "@/models/User";

/**
 * GET /api/admin/users/[id]
 * Returns user profile details (no sensitive fields) plus recent logins, searches, and plans.
 */
export async function GET(_request, { params }) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: "Invalid user ID." }, { status: 400 });
    }

    const userDoc = await User.findById(id).select("-passwordHash -__v").lean();
    if (!userDoc) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    const [searchCount, planCount, recentLogins, recentSearches, recentPlans] =
      await Promise.all([
        Search.countDocuments({ userId: id }),
        Plan.countDocuments({ userId: id }),
        LoginLog.find({ userId: id }).sort({ createdAt: -1 }).limit(10).lean(),
        Search.find({ userId: id }).sort({ createdAt: -1 }).limit(10).lean(),
        Plan.find({ userId: id }).sort({ createdAt: -1 }).limit(5).lean(),
      ]);

    return NextResponse.json(
      {
        user: toSafeAdminUserDto(userDoc, { searchCount, planCount }),
        recentLogins: recentLogins.map((l) => ({
          id: l._id.toString(),
          method: l.method,
          ip: l.ip || "unknown",
          userAgent: l.userAgent || "",
          createdAt: l.createdAt,
        })),
        recentSearches: recentSearches.map((s) => ({
          id: s._id.toString(),
          state: s.state,
          district: s.district,
          crop: s.crop,
          soilType: s.soilType,
          season: s.season,
          landAcres: s.landAcres,
          createdAt: s.createdAt,
        })),
        recentPlans: recentPlans.map((p) => ({
          id: p._id.toString(),
          crop: p.inputs?.crop || "",
          district: p.inputs?.district || "",
          state: p.inputs?.state || "",
          landAcres: p.inputs?.landAcres ?? null,
          canonicalVerdict: p.results?.canonicalVerdict || "Sell now",
          netProfit: Number(p.results?.bestScenario?.netProfit || 0),
          createdAt: p.createdAt,
        })),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Admin user detail error:", error);
    return NextResponse.json(
      { error: "Unable to load user details right now." },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/admin/users/[id]
 * Allows ONLY `{ isBlocked: boolean }` updates. Admins cannot block or demote themselves.
 */
export async function PATCH(request, { params }) {
  const { adminUser, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: "Invalid user ID." }, { status: 400 });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
    }

    if (typeof body?.isBlocked !== "boolean") {
      return NextResponse.json(
        { error: "Only boolean 'isBlocked' can be updated." },
        { status: 400 }
      );
    }

    if (id === adminUser.id) {
      return NextResponse.json(
        { error: "Admins cannot block or modify their own account." },
        { status: 400 }
      );
    }

    const updated = await User.findByIdAndUpdate(
      id,
      { $set: { isBlocked: body.isBlocked } },
      { new: true }
    )
      .select("-passwordHash -__v")
      .lean();

    if (!updated) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    const [searchCount, planCount] = await Promise.all([
      Search.countDocuments({ userId: id }),
      Plan.countDocuments({ userId: id }),
    ]);

    return NextResponse.json(
      { user: toSafeAdminUserDto(updated, { searchCount, planCount }) },
      { status: 200 }
    );
  } catch (error) {
    console.error("Admin update user error:", error);
    return NextResponse.json(
      { error: "Unable to update user status right now." },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/users/[id]
 * Deletes a farmer and cascades searches, plans, OTPs, and login logs.
 * Admins cannot delete themselves or other admins.
 */
export async function DELETE(_request, { params }) {
  const { adminUser, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: "Invalid user ID." }, { status: 400 });
    }

    if (id === adminUser.id) {
      return NextResponse.json(
        { error: "Admins cannot delete their own account." },
        { status: 400 }
      );
    }

    const target = await User.findById(id).select("email role").lean();
    if (!target) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    if (target.role === "admin") {
      return NextResponse.json(
        { error: "Admin accounts cannot be deleted." },
        { status: 403 }
      );
    }

    await Promise.all([
      Search.deleteMany({ userId: id }),
      Plan.deleteMany({ userId: id }),
      LoginLog.deleteMany({ userId: id }),
      Otp.deleteMany({ email: target.email }),
      OtpRequestLog.deleteMany({ email: target.email }),
      User.deleteOne({ _id: id }),
    ]);

    return NextResponse.json({ deleted: true, id }, { status: 200 });
  } catch (error) {
    console.error("Admin delete user error:", error);
    return NextResponse.json(
      { error: "Unable to delete user right now." },
      { status: 500 }
    );
  }
}
