import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  computeBudgetStatus,
  computeCategoryBreakdown,
  computeMonthlyTrends,
  computeSummary,
  generateSpendingInsights,
} from "../src/utils/analytics.js";

describe("FinTrack Analytics Engine", () => {
  const sampleTransactions = [
    { type: "income", amount: 100000, category: "Salary", date: "2026-12-01" },
    { type: "income", amount: 10000, category: "Freelance", date: "2026-12-10" },
    { type: "expense", amount: 25000, category: "Housing", date: "2026-12-03" },
    { type: "expense", amount: 12000, category: "Groceries", date: "2026-12-08" },
    { type: "expense", amount: 8000, category: "Dining", date: "2026-12-12" },
    { type: "savings", amount: 25000, category: "Emergency Fund", date: "2026-12-05" },
  ];

  const sampleBudgets = [
    { _id: "b1", category: "Housing", limitAmount: 25000, month: 12, year: 2026 },
    { _id: "b2", category: "Groceries", limitAmount: 10000, month: 12, year: 2026 },
    { _id: "b3", category: "Dining", limitAmount: 10000, month: 12, year: 2026 },
  ];

  it("computes summary totals, net cashflow, and utilization", () => {
    const summary = computeSummary(sampleTransactions, sampleBudgets, 25000);
    assert.equal(summary.totalIncome, 110000);
    assert.equal(summary.totalExpense, 45000);
    assert.equal(summary.totalSavings, 25000);
    assert.equal(summary.netCashflow, 65000);
    assert.equal(summary.totalBudgetLimit, 45000);
    assert.equal(summary.budgetUtilization, 100);
    assert.equal(summary.savingsTargetProgress, 100);
  });

  it("computes category breakdown sorted descending", () => {
    const breakdown = computeCategoryBreakdown(sampleTransactions, "expense");
    assert.equal(breakdown.length, 3);
    assert.equal(breakdown[0].category, "Housing");
    assert.equal(breakdown[0].amount, 25000);
    assert.equal(breakdown[0].percentage, 55.56);
  });

  it("flags exceeded and warning budgets accurately", () => {
    const statuses = computeBudgetStatus(sampleBudgets, sampleTransactions);
    const groceries = statuses.find((s) => s.category === "Groceries");
    const dining = statuses.find((s) => s.category === "Dining");
    const housing = statuses.find((s) => s.category === "Housing");

    assert.equal(groceries.status, "exceeded");
    assert.equal(groceries.remainingAmount, -2000);
    assert.equal(housing.status, "exceeded");
    assert.equal(dining.status, "warning");
    assert.equal(dining.utilization, 80);
  });

  it("builds chronological monthly trend buckets", () => {
    const trends = computeMonthlyTrends(sampleTransactions, 3, new Date(2026, 11, 15));
    assert.equal(trends.length, 3);
    assert.equal(trends[2].key, "2026-12");
    assert.equal(trends[2].income, 110000);
    assert.equal(trends[2].expense, 45000);
    assert.equal(trends[2].savings, 25000);
    assert.equal(trends[2].net, 65000);
  });

  it("generates spending insights comparing current and previous months", () => {
    const prevTransactions = [
      { type: "income", amount: 90000, category: "Salary", date: "2026-11-01" },
      { type: "expense", amount: 30000, category: "Housing", date: "2026-11-05" },
    ];
    const insights = generateSpendingInsights(
      sampleTransactions,
      sampleBudgets,
      prevTransactions,
      25000
    );
    const ids = insights.map((i) => i.id);
    assert.ok(ids.includes("top-category"));
    assert.ok(ids.includes("mom-expense-increase"));
    assert.ok(ids.includes("budget-exceeded"));
    assert.ok(ids.includes("savings-rate-strong"));
  });
});
