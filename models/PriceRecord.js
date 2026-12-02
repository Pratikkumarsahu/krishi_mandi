import mongoose from "mongoose";

/**
 * PriceRecord model: stores cached or seeded daily APMC mandi prices per crop.
 */
const PriceRecordSchema = new mongoose.Schema({
  crop: { type: String, required: true, trim: true, index: true },
  state: { type: String, required: true, trim: true, index: true },
  district: { type: String, required: true, trim: true, index: true },
  market: { type: String, required: true, trim: true },
  date: { type: Date, required: true, index: true },
  minPrice: { type: Number, required: true },
  maxPrice: { type: Number, required: true },
  modalPrice: { type: Number, required: true },
});

// Ensure one record per crop + market + date for clean idempotent upserts
PriceRecordSchema.index({ crop: 1, market: 1, date: 1 }, { unique: true });

export default mongoose.models.PriceRecord || mongoose.model("PriceRecord", PriceRecordSchema);
