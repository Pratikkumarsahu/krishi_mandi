import mongoose from "mongoose";

const SearchSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    state: { type: String, required: true, trim: true },
    district: { type: String, required: true, trim: true },
    crop: { type: String, required: true, trim: true },
    soilType: { type: String, required: true, trim: true },
    season: { type: String, required: true, trim: true },
    landAcres: { type: Number, required: true, min: 0.1 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export default mongoose.models.Search || mongoose.model("Search", SearchSchema);
