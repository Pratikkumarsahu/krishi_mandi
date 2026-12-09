/**
 * One-time migration script to mark all existing users as emailVerified: true
 * and backfill new User schema defaults (authProvider, role, isBlocked, loginCount).
 *
 * Usage: node scripts/migrate-users.js
 */

const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");

function loadEnvLocal() {
  if (process.env.MONGODB_URI) return;

  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;

  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const eqIndex = trimmed.indexOf("=");
    if (eqIndex <= 0) continue;

    const key = trimmed.slice(0, eqIndex).trim();
    let value = trimmed.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

async function main() {
  loadEnvLocal();

  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error("ERROR: MONGODB_URI is not set in environment or .env.local.");
    process.exit(1);
  }

  await mongoose.connect(mongoUri);
  const usersCollection = mongoose.connection.collection("users");

  // 1. Mark all existing users as emailVerified: true
  const verifiedResult = await usersCollection.updateMany(
    { emailVerified: { $ne: true } },
    { $set: { emailVerified: true } }
  );

  // 2. Backfill default values for new schema fields where missing
  const authProviderResult = await usersCollection.updateMany(
    { authProvider: { $exists: false } },
    { $set: { authProvider: "credentials" } }
  );
  const roleResult = await usersCollection.updateMany(
    { role: { $exists: false } },
    { $set: { role: "farmer" } }
  );
  const blockedResult = await usersCollection.updateMany(
    { isBlocked: { $exists: false } },
    { $set: { isBlocked: false } }
  );
  const loginCountResult = await usersCollection.updateMany(
    { loginCount: { $exists: false } },
    { $set: { loginCount: 0 } }
  );
  const lastLoginResult = await usersCollection.updateMany(
    { lastLoginAt: { $exists: false } },
    { $set: { lastLoginAt: null } }
  );

  console.log("Krishi Mandi user migration complete:");
  console.log(`- emailVerified -> true updated: ${verifiedResult.modifiedCount}`);
  console.log(`- authProvider defaulted: ${authProviderResult.modifiedCount}`);
  console.log(`- role defaulted: ${roleResult.modifiedCount}`);
  console.log(`- isBlocked defaulted: ${blockedResult.modifiedCount}`);
  console.log(`- loginCount defaulted: ${loginCountResult.modifiedCount}`);
  console.log(`- lastLoginAt defaulted: ${lastLoginResult.modifiedCount}`);

  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error("Migration failed:", error);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
