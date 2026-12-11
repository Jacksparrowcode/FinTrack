import Budget from "../models/Budget.js";
import SavingsGoal from "../models/SavingsGoal.js";
import Transaction from "../models/Transaction.js";
import {
  computeBudgetStatus,
  computeCategoryBreakdown,
  computeMonthlyTrends,
  computeSummary,
  generateSpendingInsights,
} from "../utils/analytics.js";
import { parseMonthYear } from "../utils/validate.js";

/**
 * Returns consolidated dashboard overview, analytics trends, budgets, and spending insights.
 */
export async function getDashboardOverview(req, res, next) {
  try {
    const { month, year } = parseMonthYear(req.query.month, req.query.year);
    const monthsCount = Math.min(12, Math.max(3, Number(req.query.months) || 6));

    const monthStart = new Date(year, month - 1, 1);
    const monthEnd = new Date(year, month, 0, 23, 59, 59, 999);

    const prevMonthDate = new Date(year, month - 2, 1);
    const prevStart = new Date(prevMonthDate.getFullYear(), prevMonthDate.getMonth(), 1);
    const prevEnd = new Date(prevMonthDate.getFullYear(), prevMonthDate.getMonth() + 1, 0, 23, 59, 59, 999);

    const trendStart = new Date(year, month - monthsCount, 1);

    const [currentTransactions, previousTransactions, trendTransactions, budgets, goals, recentTransactions] =
      await Promise.all([
        Transaction.find({
          user: req.user._id,
          date: { $gte: monthStart, $lte: monthEnd },
        }).lean(),
        Transaction.find({
          user: req.user._id,
          date: { $gte: prevStart, $lte: prevEnd },
        }).lean(),
        Transaction.find({
          user: req.user._id,
          date: { $gte: trendStart, $lte: monthEnd },
        }).lean(),
        Budget.find({ user: req.user._id, month, year }).lean(),
        SavingsGoal.find({ user: req.user._id }).sort({ createdAt: -1 }).lean(),
        Transaction.find({ user: req.user._id }).sort({ date: -1, createdAt: -1 }).limit(6).lean(),
      ]);

    const savingsTarget = req.user.monthlySavingsTarget || 0;
    const summary = computeSummary(currentTransactions, budgets, savingsTarget);
    const monthlyTrends = computeMonthlyTrends(trendTransactions, monthsCount, new Date(year, month - 1, 1));
    const expenseBreakdown = computeCategoryBreakdown(currentTransactions, "expense");
    const incomeBreakdown = computeCategoryBreakdown(currentTransactions, "income");
    const budgetStatuses = computeBudgetStatus(budgets, currentTransactions);
    const insights = generateSpendingInsights(
      currentTransactions,
      budgets,
      previousTransactions,
      savingsTarget
    );

    res.json({
      period: { month, year },
      summary,
      monthlyTrends,
      expenseBreakdown,
      incomeBreakdown,
      budgets: budgetStatuses,
      goals,
      insights,
      recentTransactions,
    });
  } catch (err) {
    next(err);
  }
}
