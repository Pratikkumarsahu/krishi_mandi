import mongoose from "mongoose";

/**
 * Cached Mongoose connection helper.
 *
 * Next.js re-executes modules on hot reloads in development. Storing the
 * connection and pending promise on `globalThis` ensures we reuse the same
 * MongoDB connection instead of opening a new one on every API request.
 */
const globalForMongoose = globalThis;

let cached = globalForMongoose.mongoose;

if (!cached) {
  cached = globalForMongoose.mongoose = { conn: null, promise: null };
}

export async function connectDB() {
  // Read the MongoDB connection string from environment variables
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error("Please define the MONGODB_URI environment variable in .env.local");
  }

  // Return existing active connection immediately if available
  if (cached.conn) {
    return cached.conn;
  }

  // Otherwise, create one shared connection promise if none is in progress
  if (!cached.promise) {
    cached.promise = mongoose
      .connect(mongoUri, { bufferCommands: false })
      .then((mongooseInstance) => mongooseInstance);
  }

  try {
    // Wait for the connection to resolve and cache it
    cached.conn = await cached.promise;
  } catch (error) {
    // Reset cached promise on failure so subsequent calls can retry
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}
