import { ArrowDownRight, ArrowUpRight, PiggyBank, Target } from "lucide-react";
import { formatCurrency } from "../utils/format.js";

export default function SummaryCards({ summary, currency }) {
  const cards = [
    {
      label: "Total Income",
      value: formatCurrency(summary?.totalIncome || 0, currency),
      sub: `${summary?.transactionCount || 0} entries this month`,
      icon: ArrowUpRight,
      bg: "#ecfdf5",
      color: "#059669",
    },
    {
      label: "Total Expenses",
      value: formatCurrency(summary?.totalExpense || 0, currency),
      sub:
        summary?.totalBudgetLimit > 0
          ? `${summary.budgetUtilization}% of monthly budget`
          : "No category budgets set",
      icon: ArrowDownRight,
      bg: "#fef2f2",
      color: "#dc2626",
    },
    {
      label: "Monthly Savings",
      value: formatCurrency(summary?.effectiveSavings || 0, currency),
      sub: `${summary?.savingsRate || 0}% savings rate`,
      icon: PiggyBank,
      bg: "#e0f2fe",
      color: "#0284c7",
    },
    {
      label: "Net Cashflow",
      value: formatCurrency(summary?.netCashflow || 0, currency),
      sub:
        summary?.monthlySavingsTarget > 0
          ? `Savings goal: ${summary.savingsTargetProgress}% achieved`
          : "Income minus expenses",
      icon: Target,
      bg: "#eef2ff",
      color: "#4f46e5",
    },
  ];

  return (
    <section className="kpi-grid">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <div className="kpi-card" key={c.label}>
            <div className="kpi-top">
              <span>{c.label}</span>
              <span className="kpi-icon" style={{ background: c.bg, color: c.color }}>
                <Icon size={18} />
              </span>
            </div>
            <div className="kpi-value">{c.value}</div>
            <div className="kpi-sub">{c.sub}</div>
          </div>
        );
      })}
    </section>
  );
}
