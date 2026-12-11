import SavingsGoal from "../models/SavingsGoal.js";
import { parseNonNegativeNumber, parsePositiveNumber } from "../utils/validate.js";

export async function listSavingsGoals(req, res, next) {
  try {
    const goals = await SavingsGoal.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
    res.json({ goals });
  } catch (err) {
    next(err);
  }
}

export async function createSavingsGoal(req, res, next) {
  try {
    const { title, targetAmount, currentAmount = 0, deadline, category } = req.body;

    if (!title || typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ message: "Goal title is required" });
    }

    const parsedTarget = parsePositiveNumber(targetAmount, "Target amount");
    const parsedCurrent = parseNonNegativeNumber(currentAmount, "Current amount");

    let parsedDeadline;
    if (deadline) {
      parsedDeadline = new Date(deadline);
      if (Number.isNaN(parsedDeadline.getTime())) {
        return res.status(400).json({ message: "Invalid deadline date" });
      }
    }

    const goal = await SavingsGoal.create({
      user: req.user._id,
      title: title.trim(),
      targetAmount: parsedTarget,
      currentAmount: parsedCurrent,
      deadline: parsedDeadline,
      category: category?.trim() || "General",
    });

    res.status(201).json({ goal });
  } catch (err) {
    next(err);
  }
}

export async function updateSavingsGoal(req, res, next) {
  try {
    const updates = {};
    if (req.body.title !== undefined) updates.title = String(req.body.title).trim();
    if (req.body.targetAmount !== undefined) {
      updates.targetAmount = parsePositiveNumber(req.body.targetAmount, "Target amount");
    }
    if (req.body.currentAmount !== undefined) {
      updates.currentAmount = parseNonNegativeNumber(req.body.currentAmount, "Current amount");
    }
    if (req.body.category !== undefined) updates.category = String(req.body.category).trim();
    if (req.body.deadline !== undefined) {
      updates.deadline = req.body.deadline ? new Date(req.body.deadline) : null;
    }

    const goal = await SavingsGoal.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updates,
      { new: true, runValidators: true }
    );

    if (!goal) {
      return res.status(404).json({ message: "Savings goal not found" });
    }

    res.json({ goal });
  } catch (err) {
    next(err);
  }
}

export async function deleteSavingsGoal(req, res, next) {
  try {
    const goal = await SavingsGoal.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!goal) {
      return res.status(404).json({ message: "Savings goal not found" });
    }

    res.json({ message: "Savings goal deleted", id: goal._id });
  } catch (err) {
    next(err);
  }
}
