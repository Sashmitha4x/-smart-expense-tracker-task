import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    transactionId: {
      type: String,
      required: [true, "Transaction ID is required"],
      trim: true,
      uppercase: true,
    },
    title: {
      type: String,
      required: [true, "Transaction title is required"],
      trim: true,
      maxlength: 120,
    },
    amount: {
      type: Number,
      required: [true, "Transaction amount is required"],
      min: [0.01, "Amount must be greater than zero"],
    },
    type: {
      type: String,
      enum: ["Income", "Expense"],
      required: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    paymentMethod: {
      type: String,
      default: "Bank Transfer (SWIFT)",
      trim: true,
    },
    date: {
      type: String,
      required: true,
    },
    notes: {
      type: String,
      default: "",
      trim: true,
      maxlength: 240,
    },
  },
  { timestamps: true }
);

// Unique per user so each user starts at #TXN-2026-001
transactionSchema.index({ user: 1, transactionId: 1 }, { unique: true });
transactionSchema.index({ user: 1, type: 1, date: -1 });

export default mongoose.model("Transaction", transactionSchema);