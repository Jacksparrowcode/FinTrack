import Budget from "../models/Budget.js";
import Transaction from "../models/Transaction.js";
import { computeBudgetStatus } from "../utils/analytics.js";
import { parseMonthYear, parsePositiveNumber } from "../utils/validate.js";

export async function listBudgets(req, res, next) {
  try {
    const { month, year } = parseMonthYear(req.query.month, req.query.year);
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59, 999);

    const [budgets, monthTransactions] = await Promise.all([
      Budget.find({ user: req.user._id, month, year }).lean(),
      Transaction.find({
        user: req.user._id,
        type: "expense",
        date: { $gte: start, $lte: end },
      }).lean(),
    ]);

    const items = computeBudgetStatus(budgets, monthTransactions);
    res.json({ month, year, budgets: items });
  } catch (err) {
    next(err);
  }
}

export async function upsertBudget(req, res, next) {
  try {
    const { category, limitAmount } = req.body;
    const { month, year } = parseMonthYear(req.body.month, req.body.year);

    if (!category || typeof category !== "string" || !category.trim()) {
      return res.status(400).json({ message: "Budget category is required" });
    }

    const parsedLimit = parsePositiveNumber(limitAmount, "Budget limit");

    const budget = await Budget.findOneAndUpdate(
      { user: req.user._id, month, year, category: category.trim() },
      { limitAmount: parsedLimit },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    res.status(201).json({ budget });
  } catch (err) {
    next(err);
  }
}

export async function deleteBudget(req, res, next) {
  try {
    const budget = await Budget.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!budget) {
      return res.status(404).json({ message: "Budget not found" });
    }

    res.json({ message: "Budget deleted", id: budget._id });
  } catch (err) {
    next(err);
  }
}
