import { CategoryBreakdownChart, MonthlyCashflowChart } from "../components/Charts.jsx";
import { formatCurrency } from "../utils/format.js";

export default function AnalyticsPage({ dashboard, currency }) {
  const {
    monthlyTrends = [],
    expenseBreakdown = [],
    incomeBreakdown = [],
    summary,
  } = dashboard || {};

  const total6MIncome = monthlyTrends.reduce((s, m) => s + m.income, 0);
  const total6MExpense = monthlyTrends.reduce((s, m) => s + m.expense, 0);
  const total6MSavings = monthlyTrends.reduce((s, m) => s + m.savings, 0);
  const avgMonthlyExpense = monthlyTrends.length ? total6MExpense / monthlyTrends.length : 0;

  return (
    <>
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">6-Month Income</div>
          <div className="kpi-value">{formatCurrency(total6MIncome, currency)}</div>
          <div className="kpi-sub">Cumulative inflow</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-top">6-Month Expenses</div>
          <div className="kpi-value">{formatCurrency(total6MExpense, currency)}</div>
          <div className="kpi-sub">Avg {formatCurrency(avgMonthlyExpense, currency)} / month</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-top">6-Month Dedicated Savings</div>
          <div className="kpi-value">{formatCurrency(total6MSavings, currency)}</div>
          <div className="kpi-sub">Tracked savings transfers</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-top">Current Savings Rate</div>
          <div className="kpi-value">{summary?.savingsRate || 0}%</div>
          <div className="kpi-sub">Benchmark target: 20%+</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Monthly Income, Expenses & Savings Comparison</h3>
        </div>
        <MonthlyCashflowChart data={monthlyTrends} currency={currency} />
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3>Expense Distribution by Category</h3>
          </div>
          <CategoryBreakdownChart
            items={expenseBreakdown}
            currency={currency}
            emptyText="No expenses recorded for this month."
          />
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Income Sources Breakdown</h3>
          </div>
          <CategoryBreakdownChart
            items={incomeBreakdown}
            currency={currency}
            emptyText="No income recorded for this month."
          />
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Month-by-Month Ledger Summary</h3>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Month</th>
                <th style={{ textAlign: "right" }}>Income</th>
                <th style={{ textAlign: "right" }}>Expenses</th>
                <th style={{ textAlign: "right" }}>Savings</th>
                <th style={{ textAlign: "right" }}>Net Cashflow</th>
              </tr>
            </thead>
            <tbody>
              {monthlyTrends.map((m) => (
                <tr key={m.key}>
                  <td style={{ fontWeight: 600 }}>{m.label}</td>
                  <td style={{ textAlign: "right", color: "#059669" }}>
                    {formatCurrency(m.income, currency)}
                  </td>
                  <td style={{ textAlign: "right", color: "#dc2626" }}>
                    {formatCurrency(m.expense, currency)}
                  </td>
                  <td style={{ textAlign: "right", color: "#0284c7" }}>
                    {formatCurrency(m.savings, currency)}
                  </td>
                  <td style={{ textAlign: "right", fontWeight: 700 }}>
                    {formatCurrency(m.net, currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
