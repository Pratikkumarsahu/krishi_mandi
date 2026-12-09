import mongoose from "mongoose";

/**
 * Otp model: stores active hashed 6-digit OTPs with a MongoDB TTL index on `expiresAt`
 * so expired OTPs are automatically removed by the database.
 */
const OtpSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
    index: true,
  },
  otpHash: {
    type: String,
    required: true,
  },
  purpose: {
    type: String,
    enum: ["verify-email", "reset-password"],
    default: "verify-email",
  },
  expiresAt: {
    type: Date,
    required: true,
    index: { expireAfterSeconds: 0 },
  },
  attempts: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

/**
 * Lightweight 1-hour log to enforce the 60-second resend cooldown and max 5 requests/hour,
 * even when individual OTP records expire after 10 minutes or are deleted after max wrong tries.
 */
const OtpRequestLogSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
    index: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: { expireAfterSeconds: 3600 },
  },
});

export const Otp = mongoose.models.Otp || mongoose.model("Otp", OtpSchema);
export const OtpRequestLog =
  mongoose.models.OtpRequestLog || mongoose.model("OtpRequestLog", OtpRequestLogSchema);

export default Otp;
