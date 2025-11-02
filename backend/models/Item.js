import mongoose from "mongoose";

const itemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    type: { type: String, required: true },
    quantity: { type: Number, required: true },
    description: { type: String, trim: true, default: "" },
    currentStatus: {
      type: String,
      enum: ["in", "out"],
      default: "in",
    },
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    // ✅ Add this to track who deleted the item
    deletedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Item", itemSchema);
