import Transaction, { TRANSACTION_TYPES } from "../models/Transaction.js";
import { parsePositiveNumber } from "../utils/validate.js";

export async function listTransactions(req, res, next) {
  try {
    const { type, category, search, month, year, page = 1, limit = 25 } = req.query;
    const filter = { user: req.user._id };

    if (type && TRANSACTION_TYPES.includes(type)) {
      filter.type = type;
    }
    if (category && category !== "all") {
      filter.category = category;
    }
    if (search && typeof search === "string" && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [{ description: regex }, { category: regex }, { paymentMethod: regex }];
    }
    if (month && year) {
      const m = Number(month);
      const y = Number(year);
      if (Number.isInteger(m) && Number.isInteger(y) && m >= 1 && m <= 12) {
        const start = new Date(y, m - 1, 1);
        const end = new Date(y, m, 0, 23, 59, 59, 999);
        filter.date = { $gte: start, $lte: end };
      }
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(limit) || 25));

    const [items, total] = await Promise.all([
      Transaction.find(filter)
        .sort({ date: -1, createdAt: -1 })
        .skip((pageNum - 1) * pageSize)
        .limit(pageSize)
        .lean(),
      Transaction.countDocuments(filter),
    ]);

    res.json({
      transactions: items,
      pagination: {
        page: pageNum,
        limit: pageSize,
        total,
        pages: Math.ceil(total / pageSize) || 1,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function createTransaction(req, res, next) {
  try {
    const { type, amount, category, description, date, paymentMethod } = req.body;

    if (!TRANSACTION_TYPES.includes(type)) {
      return res.status(400).json({ message: "Type must be income, expense, or savings" });
    }
    if (!category || typeof category !== "string" || !category.trim()) {
      return res.status(400).json({ message: "Category is required" });
    }

    const parsedAmount = parsePositiveNumber(amount, "Amount");
    const parsedDate = date ? new Date(date) : new Date();
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({ message: "Invalid transaction date" });
    }

    const tx = await Transaction.create({
      user: req.user._id,
      type,
      amount: parsedAmount,
      category: category.trim(),
      description: typeof description === "string" ? description.trim() : "",
      date: parsedDate,
      paymentMethod: paymentMethod || "UPI",
    });

    res.status(201).json({ transaction: tx });
  } catch (err) {
    next(err);
  }
}

export async function updateTransaction(req, res, next) {
  try {
    const { id } = req.params;
    const updates = {};

    if (req.body.type !== undefined) {
      if (!TRANSACTION_TYPES.includes(req.body.type)) {
        return res.status(400).json({ message: "Type must be income, expense, or savings" });
      }
      updates.type = req.body.type;
    }
    if (req.body.amount !== undefined) {
      updates.amount = parsePositiveNumber(req.body.amount, "Amount");
    }
    if (req.body.category !== undefined) {
      if (!req.body.category || !String(req.body.category).trim()) {
        return res.status(400).json({ message: "Category cannot be empty" });
      }
      updates.category = String(req.body.category).trim();
    }
    if (req.body.description !== undefined) {
      updates.description = String(req.body.description).trim();
    }
    if (req.body.date !== undefined) {
      const d = new Date(req.body.date);
      if (Number.isNaN(d.getTime())) {
        return res.status(400).json({ message: "Invalid transaction date" });
      }
      updates.date = d;
    }
    if (req.body.paymentMethod !== undefined) {
      updates.paymentMethod = req.body.paymentMethod;
    }

    const tx = await Transaction.findOneAndUpdate(
      { _id: id, user: req.user._id },
      updates,
      { new: true, runValidators: true }
    );

    if (!tx) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    res.json({ transaction: tx });
  } catch (err) {
    next(err);
  }
}

export async function deleteTransaction(req, res, next) {
  try {
    const tx = await Transaction.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!tx) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    res.json({ message: "Transaction deleted", id: tx._id });
  } catch (err) {
    next(err);
  }
}
