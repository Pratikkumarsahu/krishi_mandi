import mongoose from "mongoose";

/**
 * Plan model: stores a logged-in farmer's Profit Planner inputs and calculated results.
 */
const PlanSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  inputs: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
  },
  results: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.Plan || mongoose.model("Plan", PlanSchema);
