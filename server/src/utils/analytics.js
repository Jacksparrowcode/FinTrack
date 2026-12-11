/**
 * Pure analytics, budget-tracking, and spending-insights engine for FinTrack.
 */

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/**
 * Compute headline financial summary for a given list of transactions and budgets.
 */
export function computeSummary(transactions, budgets = [], monthlySavingsTarget = 0) {
  let totalIncome = 0;
  let totalExpense = 0;
  let totalSavings = 0;

  for (const tx of transactions) {
    const amt = Number(tx.amount) || 0;
    if (tx.type === "income") totalIncome += amt;
    else if (tx.type === "expense") totalExpense += amt;
    else if (tx.type === "savings") totalSavings += amt;
  }

  const netCashflow = totalIncome - totalExpense;
  const effectiveSavings = totalSavings > 0 ? totalSavings : Math.max(0, netCashflow);
  const savingsRate = totalIncome > 0 ? round2((effectiveSavings / totalIncome) * 100) : 0;

  const totalBudgetLimit = budgets.reduce((sum, b) => sum + (Number(b.limitAmount) || 0), 0);
  const budgetUtilization = totalBudgetLimit > 0 ? round2((totalExpense / totalBudgetLimit) * 100) : 0;
  const savingsTargetProgress =
    monthlySavingsTarget > 0 ? round2((effectiveSavings / monthlySavingsTarget) * 100) : 0;

  return {
    totalIncome: round2(totalIncome),
    totalExpense: round2(totalExpense),
    totalSavings: round2(totalSavings),
    effectiveSavings: round2(effectiveSavings),
    netCashflow: round2(netCashflow),
    savingsRate,
    totalBudgetLimit: round2(totalBudgetLimit),
    budgetUtilization,
    monthlySavingsTarget: round2(monthlySavingsTarget),
    savingsTargetProgress,
    transactionCount: transactions.length,
  };
}

/**
 * Group transactions into chronological monthly buckets for trend visualization.
 */
export function computeMonthlyTrends(transactions, monthsCount = 6, referenceDate = new Date()) {
  const buckets = [];
  const bucketMap = new Map();

  for (let i = monthsCount - 1; i >= 0; i -= 1) {
    const d = new Date(referenceDate.getFullYear(), referenceDate.getMonth() - i, 1);
    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    const key = `${year}-${String(month).padStart(2, "0")}`;
    const bucket = {
      key,
      year,
      month,
      label: `${MONTH_LABELS[month - 1]} ${String(year).slice(-2)}`,
      income: 0,
      expense: 0,
      savings: 0,
      net: 0,
    };
    buckets.push(bucket);
    bucketMap.set(key, bucket);
  }

  for (const tx of transactions) {
    const d = new Date(tx.date);
    if (Number.isNaN(d.getTime())) continue;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const bucket = bucketMap.get(key);
    if (!bucket) continue;

    const amt = Number(tx.amount) || 0;
    if (tx.type === "income") bucket.income += amt;
    else if (tx.type === "expense") bucket.expense += amt;
    else if (tx.type === "savings") bucket.savings += amt;
  }

  return buckets.map((b) => ({
    ...b,
    income: round2(b.income),
    expense: round2(b.expense),
    savings: round2(b.savings),
    net: round2(b.income - b.expense),
  }));
}

/**
 * Aggregate transactions by category for a specified transaction type.
 */
export function computeCategoryBreakdown(transactions, type = "expense") {
  const totals = new Map();
  let grandTotal = 0;

  for (const tx of transactions) {
    if (tx.type !== type) continue;
    const amt = Number(tx.amount) || 0;
    const cat = tx.category || "Other";
    totals.set(cat, (totals.get(cat) || 0) + amt);
    grandTotal += amt;
  }

  return Array.from(totals.entries())
    .map(([category, amount]) => ({
      category,
      amount: round2(amount),
      percentage: grandTotal > 0 ? round2((amount / grandTotal) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
}

/**
 * Pair monthly category budgets with actual expense spending for that month.
 */
export function computeBudgetStatus(budgets, monthTransactions) {
  const spentByCategory = new Map();
  for (const tx of monthTransactions) {
    if (tx.type !== "expense") continue;
    const cat = tx.category || "Other";
    spentByCategory.set(cat, (spentByCategory.get(cat) || 0) + (Number(tx.amount) || 0));
  }

  return budgets
    .map((b) => {
      const limit = Number(b.limitAmount) || 0;
      const spent = round2(spentByCategory.get(b.category) || 0);
      const remaining = round2(limit - spent);
      const utilization = limit > 0 ? round2((spent / limit) * 100) : 0;
      let status = "healthy";
      if (utilization >= 100) status = "exceeded";
      else if (utilization >= 80) status = "warning";

      return {
        _id: b._id,
        category: b.category,
        month: b.month,
        year: b.year,
        limitAmount: round2(limit),
        spentAmount: spent,
        remainingAmount: remaining,
        utilization,
        status,
      };
    })
    .sort((a, b) => b.utilization - a.utilization);
}

/**
 * Generate actionable spending insights comparing current month vs previous month and budgets.
 */
export function generateSpendingInsights(
  currentTransactions,
  budgets = [],
  previousTransactions = [],
  monthlySavingsTarget = 0
) {
  const insights = [];
  const currentSummary = computeSummary(currentTransactions, budgets, monthlySavingsTarget);
  const prevSummary = computeSummary(previousTransactions);
  const expenseCategories = computeCategoryBreakdown(currentTransactions, "expense");
  const budgetStatuses = computeBudgetStatus(budgets, currentTransactions);

  if (expenseCategories.length > 0) {
    const top = expenseCategories[0];
    insights.push({
      id: "top-category",
      severity: top.percentage >= 40 ? "warning" : "info",
      title: `Top Spending Driver: ${top.category}`,
      message: `${top.category} accounts for ${top.percentage}% of this month's expenses (${round2(top.amount)}).`,
      metric: `${top.percentage}%`,
    });
  }

  if (prevSummary.totalExpense > 0) {
    const delta = currentSummary.totalExpense - prevSummary.totalExpense;
    const pctChange = round2((delta / prevSummary.totalExpense) * 100);
    if (pctChange > 10) {
      insights.push({
        id: "mom-expense-increase",
        severity: "warning",
        title: "Monthly Spending Up",
        message: `Expenses increased by ${pctChange}% compared to last month.`,
        metric: `+${pctChange}%`,
      });
    } else if (pctChange < -5) {
      insights.push({
        id: "mom-expense-decrease",
        severity: "positive",
        title: "Monthly Spending Down",
        message: `Great control! Expenses dropped by ${Math.abs(pctChange)}% compared to last month.`,
        metric: `${pctChange}%`,
      });
    }
  }

  const exceededBudgets = budgetStatuses.filter((b) => b.status === "exceeded");
  const warningBudgets = budgetStatuses.filter((b) => b.status === "warning");

  if (exceededBudgets.length > 0) {
    const names = exceededBudgets.map((b) => b.category).join(", ");
    insights.push({
      id: "budget-exceeded",
      severity: "critical",
      title: `${exceededBudgets.length} Budget${exceededBudgets.length > 1 ? "s" : ""} Exceeded`,
      message: `Spending exceeded planned limits in: ${names}.`,
      metric: `${exceededBudgets.length} over`,
    });
  } else if (warningBudgets.length > 0) {
    const names = warningBudgets.map((b) => b.category).join(", ");
    insights.push({
      id: "budget-warning",
      severity: "warning",
      title: "Approaching Budget Limits",
      message: `You have used over 80% of your budget in: ${names}.`,
      metric: `${warningBudgets.length} near limit`,
    });
  } else if (budgetStatuses.length > 0) {
    insights.push({
      id: "budget-healthy",
      severity: "positive",
      title: "All Budgets On Track",
      message: "Every budgeted category is currently within healthy spending thresholds.",
      metric: "100% on track",
    });
  }

  if (currentSummary.totalIncome > 0) {
    if (currentSummary.savingsRate >= 20) {
      insights.push({
        id: "savings-rate-strong",
        severity: "positive",
        title: "Healthy Savings Rate",
        message: `You are saving ${currentSummary.savingsRate}% of your income this month (recommended benchmark: 20%+).`,
        metric: `${currentSummary.savingsRate}%`,
      });
    } else {
      insights.push({
        id: "savings-rate-low",
        severity: "info",
        title: "Savings Rate Opportunity",
        message: `Your current savings rate is ${currentSummary.savingsRate}%. Trimming discretionary expenses can move you closer to 20%.`,
        metric: `${currentSummary.savingsRate}%`,
      });
    }
  }

  return insights;
}
