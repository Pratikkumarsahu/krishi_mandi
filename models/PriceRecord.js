import mongoose from "mongoose";

const PriceRecordSchema = new mongoose.Schema({
  crop: { type: String, required: true, index: true },
  state: { type: String, required: true, index: true },
  district: { type: String, required: true, index: true },
  market: { type: String, required: true },
  date: { type: Date, required: true, index: true },
  minPrice: { type: Number, required: true },
  maxPrice: { type: Number, required: true },
  modalPrice: { type: Number, required: true },
});

export default mongoose.models.PriceRecord || mongoose.model("PriceRecord", PriceRecordSchema);
