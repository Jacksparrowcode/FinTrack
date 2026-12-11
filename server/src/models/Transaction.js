import mongoose from "mongoose";

export const TRANSACTION_TYPES = ["income", "expense", "savings"];

export const TRANSACTION_CATEGORIES = [
  "Salary",
  "Freelance",
  "Investments",
  "Bonus",
  "Other Income",
  "Housing",
  "Groceries",
  "Dining",
  "Transportation",
  "Utilities",
  "Healthcare",
  "Entertainment",
  "Shopping",
  "Education",
  "Travel",
  "Subscriptions",
  "Emergency Fund",
  "Retirement",
  "Goal Deposit",
  "Other",
];

const transactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      required: [true, "Transaction type is required"],
      enum: TRANSACTION_TYPES,
      index: true,
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [0.01, "Amount must be greater than zero"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
      maxlength: [50, "Category cannot exceed 50 characters"],
    },
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: [200, "Description cannot exceed 200 characters"],
    },
    date: {
      type: Date,
      required: [true, "Date is required"],
      default: Date.now,
      index: true,
    },
    paymentMethod: {
      type: String,
      enum: ["Bank Transfer", "UPI", "Credit Card", "Debit Card", "Cash", "Auto-Debit"],
      default: "UPI",
    },
  },
  { timestamps: true }
);

transactionSchema.index({ user: 1, date: -1 });
transactionSchema.index({ user: 1, type: 1, date: -1 });

export default mongoose.model("Transaction", transactionSchema);
