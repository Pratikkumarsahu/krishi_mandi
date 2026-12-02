import mongoose from "mongoose";

/**
 * Search model: stores a logged-in farmer's saved crop/mandi search inputs
 * and optional saved AI/selling report snapshot.
 */
const SearchSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  state: { type: String, required: true, trim: true },
  district: { type: String, required: true, trim: true },
  crop: { type: String, required: true, trim: true },
  soilType: { type: String, required: true, trim: true },
  season: { type: String, required: true, trim: true },
  landAcres: { type: Number, required: true, min: 0.1 },
  insights: { type: mongoose.Schema.Types.Mixed, default: null },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.Search || mongoose.model("Search", SearchSchema);
