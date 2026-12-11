import { CategoryBreakdownChart, MonthlyCashflowChart } from "../components/Charts.jsx";
import SummaryCards from "../components/SummaryCards.jsx";
import { formatCurrency, formatDate } from "../utils/format.js";

export default function OverviewPage({ dashboard, currency, onNavigate }) {
  const {
    summary,
    monthlyTrends = [],
    expenseBreakdown = [],
    budgets = [],
    insights = [],
    recentTransactions = [],
  } = dashboard || {};

  return (
    <>
      <SummaryCards summary={summary} currency={currency} />

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3>6-Month Cashflow Trend</h3>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigate("analytics")}
            >
              View Analytics
            </button>
          </div>
          <MonthlyCashflowChart data={monthlyTrends} currency={currency} />
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Top Expense Categories</h3>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigate("budgets")}
            >
              Manage Budgets
            </button>
          </div>
          <CategoryBreakdownChart items={expenseBreakdown} currency={currency} />
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3>Monthly Budget Health</h3>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigate("budgets")}
            >
              Budget Planner
            </button>
          </div>
          {!budgets.length ? (
            <div className="empty-state">No budgets configured for this month.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {budgets.slice(0, 5).map((b) => {
                const barColor =
                  b.status === "exceeded"
                    ? "#dc2626"
                    : b.status === "warning"
                      ? "#d97706"
                      : "#059669";
                return (
                  <div key={b._id || b.category}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "0.86rem",
                        marginBottom: 6,
                      }}
                    >
                      <strong>{b.category}</strong>
                      <span>
                        {formatCurrency(b.spentAmount, currency)} /{" "}
                        {formatCurrency(b.limitAmount, currency)} ({b.utilization}%)
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${Math.min(100, b.utilization)}%`,
                          background: barColor,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Spending Insights</h3>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigate("insights")}
            >
              All Insights
            </button>
          </div>
          {!insights.length ? (
            <div className="empty-state">Add transactions to unlock automated spending insights.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {insights.slice(0, 3).map((ins) => (
                <div className="insight-item" key={ins.id}>
                  <div>
                    <strong style={{ fontSize: "0.9rem", display: "block" }}>{ins.title}</strong>
                    <span style={{ fontSize: "0.82rem", color: "#64748b" }}>{ins.message}</span>
                  </div>
                  <span className={`badge badge-${ins.severity}`}>{ins.metric}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Recent Transactions</h3>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigate("transactions")}
          >
            View All
          </button>
        </div>
        {!recentTransactions.length ? (
          <div className="empty-state">No transactions recorded yet.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Type</th>
                  <th style={{ textAlign: "right" }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {recentTransactions.map((tx) => (
                  <tr key={tx._id}>
                    <td>{formatDate(tx.date)}</td>
                    <td style={{ fontWeight: 600 }}>{tx.category}</td>
                    <td style={{ color: "#64748b" }}>{tx.description || "—"}</td>
                    <td>
                      <span className={`badge badge-${tx.type}`}>{tx.type}</span>
                    </td>
                    <td style={{ textAlign: "right", fontWeight: 600 }}>
                      {tx.type === "expense" ? "-" : "+"}
                      {formatCurrency(tx.amount, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
