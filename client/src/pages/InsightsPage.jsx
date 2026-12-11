import { AlertTriangle, CheckCircle2, Info, Sparkles } from "lucide-react";
import { formatCurrency } from "../utils/format.js";

function InsightIcon({ severity }) {
  if (severity === "critical" || severity === "warning") {
    return <AlertTriangle size={18} color={severity === "critical" ? "#dc2626" : "#d97706"} />;
  }
  if (severity === "positive") {
    return <CheckCircle2 size={18} color="#059669" />;
  }
  return <Info size={18} color="#4f46e5" />;
}

export default function InsightsPage({ dashboard, currency }) {
  const { insights = [], expenseBreakdown = [], budgets = [], summary } = dashboard || {};
  const overBudgets = budgets.filter((b) => b.status === "exceeded" || b.status === "warning");

  return (
    <>
      <div className="card">
        <div className="card-header">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Sparkles size={18} color="#4f46e5" />
            <h3>Automated Spending Insights</h3>
          </div>
          <span className="badge badge-info">{insights.length} signals</span>
        </div>

        {!insights.length ? (
          <div className="empty-state">
            Record income, expenses, and monthly budgets to generate personalized insights.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {insights.map((ins) => (
              <div className="insight-item" key={ins.id}>
                <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                  <InsightIcon severity={ins.severity} />
                  <div>
                    <strong style={{ display: "block", fontSize: "0.95rem" }}>{ins.title}</strong>
                    <p style={{ fontSize: "0.86rem", color: "#475569", marginTop: 2 }}>
                      {ins.message}
                    </p>
                  </div>
                </div>
                <span className={`badge badge-${ins.severity}`}>{ins.metric}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3>Top Expense Drivers</h3>
          </div>
          {!expenseBreakdown.length ? (
            <div className="empty-state">No expenses tracked for this period.</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Category</th>
                    <th style={{ textAlign: "right" }}>Spent</th>
                    <th style={{ textAlign: "right" }}>Share</th>
                  </tr>
                </thead>
                <tbody>
                  {expenseBreakdown.map((item) => (
                    <tr key={item.category}>
                      <td style={{ fontWeight: 600 }}>{item.category}</td>
                      <td style={{ textAlign: "right" }}>
                        {formatCurrency(item.amount, currency)}
                      </td>
                      <td style={{ textAlign: "right" }}>{item.percentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Budget Alerts & Action Items</h3>
          </div>
          {!overBudgets.length ? (
            <div className="empty-state">
              All monitored categories are within safe limits. Monthly savings rate:{" "}
              <strong>{summary?.savingsRate || 0}%</strong>.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {overBudgets.map((b) => (
                <div className="insight-item" key={b._id || b.category}>
                  <div>
                    <strong>{b.category}</strong>
                    <p style={{ fontSize: "0.82rem", color: "#64748b" }}>
                      {b.remainingAmount < 0
                        ? `Over budget by ${formatCurrency(Math.abs(b.remainingAmount), currency)}`
                        : `Only ${formatCurrency(b.remainingAmount, currency)} remaining`}
                    </p>
                  </div>
                  <span
                    className={`badge ${
                      b.status === "exceeded" ? "badge-critical" : "badge-warning"
                    }`}
                  >
                    {b.utilization}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
