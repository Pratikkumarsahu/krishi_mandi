import mongoose from "mongoose";

/**
 * LoginLog model: tracks every successful login (credentials, google, or otp)
 * along with client IP (x-forwarded-for) and User-Agent metadata.
 */
const LoginLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  method: {
    type: String,
    enum: ["credentials", "google", "otp"],
    required: true,
  },
  ip: {
    type: String,
    default: "unknown",
    trim: true,
  },
  userAgent: {
    type: String,
    default: "",
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

// Compound index for fast per-user recent login queries
LoginLogSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.models.LoginLog || mongoose.model("LoginLog", LoginLogSchema);
