import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { api } from "../api/client.js";
import { formatCurrency, formatDate } from "../utils/format.js";

const EXPENSE_CATEGORIES = [
  "Housing",
  "Groceries",
  "Dining",
  "Transportation",
  "Utilities",
  "Healthcare",
  "Entertainment",
  "Shopping",
  "Education",
  "Travel",
  "Subscriptions",
  "Other",
];

export default function BudgetsPage({
  dashboard,
  month,
  year,
  currency,
  onDataChanged,
}) {
  const budgets = dashboard?.budgets || [];
  const goals = dashboard?.goals || [];

  const [category, setCategory] = useState("Groceries");
  const [limitAmount, setLimitAmount] = useState("");
  const [goalTitle, setGoalTitle] = useState("");
  const [goalTarget, setGoalTarget] = useState("");
  const [goalCurrent, setGoalCurrent] = useState("0");
  const [goalDeadline, setGoalDeadline] = useState("");
  const [error, setError] = useState("");

  async function handleAddBudget(e) {
    e.preventDefault();
    setError("");
    try {
      await api.upsertBudget({
        category,
        limitAmount: Number(limitAmount),
        month,
        year,
      });
      setLimitAmount("");
      onDataChanged();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteBudget(id) {
    await api.deleteBudget(id);
    onDataChanged();
  }

  async function handleAddGoal(e) {
    e.preventDefault();
    setError("");
    try {
      await api.createGoal({
        title: goalTitle,
        targetAmount: Number(goalTarget),
        currentAmount: Number(goalCurrent || 0),
        deadline: goalDeadline || undefined,
      });
      setGoalTitle("");
      setGoalTarget("");
      setGoalCurrent("0");
      setGoalDeadline("");
      onDataChanged();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleContributeGoal(goal, delta) {
    await api.updateGoal(goal._id, {
      currentAmount: Math.max(0, Number(goal.currentAmount || 0) + delta),
    });
    onDataChanged();
  }

  async function handleDeleteGoal(id) {
    await api.deleteGoal(id);
    onDataChanged();
  }

  return (
    <>
      {error && <div className="error-banner">{error}</div>}

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3>Set Monthly Category Budget</h3>
          </div>
          <form className="form-grid" onSubmit={handleAddBudget}>
            <div className="grid-2" style={{ gap: 12 }}>
              <div className="field">
                <label>Category</label>
                <select
                  className="select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Monthly Limit</label>
                <input
                  className="input"
                  type="number"
                  min="1"
                  step="0.01"
                  required
                  placeholder="e.g. 8000"
                  value={limitAmount}
                  onChange={(e) => setLimitAmount(e.target.value)}
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary">
              <Plus size={16} />
              <span>Save Budget Plan</span>
            </button>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Create Savings Goal</h3>
          </div>
          <form className="form-grid" onSubmit={handleAddGoal}>
            <div className="field">
              <label>Goal Title</label>
              <input
                className="input"
                type="text"
                required
                placeholder="e.g. Emergency Fund"
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
              />
            </div>
            <div className="grid-3" style={{ gap: 10 }}>
              <div className="field">
                <label>Target</label>
                <input
                  className="input"
                  type="number"
                  min="1"
                  required
                  placeholder="100000"
                  value={goalTarget}
                  onChange={(e) => setGoalTarget(e.target.value)}
                />
              </div>
              <div className="field">
                <label>Saved</label>
                <input
                  className="input"
                  type="number"
                  min="0"
                  value={goalCurrent}
                  onChange={(e) => setGoalCurrent(e.target.value)}
                />
              </div>
              <div className="field">
                <label>Deadline</label>
                <input
                  className="input"
                  type="date"
                  value={goalDeadline}
                  onChange={(e) => setGoalDeadline(e.target.value)}
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary">
              <Plus size={16} />
              <span>Add Savings Goal</span>
            </button>
          </form>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Category Budget Utilization</h3>
        </div>
        {!budgets.length ? (
          <div className="empty-state">No budgets set for this month yet.</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {budgets.map((b) => {
              const barColor =
                b.status === "exceeded"
                  ? "#dc2626"
                  : b.status === "warning"
                    ? "#d97706"
                    : "#059669";
              return (
                <div
                  key={b._id}
                  style={{
                    border: "1px solid var(--border)",
                    borderRadius: 12,
                    padding: 14,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 8,
                      gap: 10,
                    }}
                  >
                    <div>
                      <strong>{b.category}</strong>
                      <span style={{ marginLeft: 10, fontSize: "0.82rem", color: "#64748b" }}>
                        {formatCurrency(b.spentAmount, currency)} spent of{" "}
                        {formatCurrency(b.limitAmount, currency)}
                      </span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span
                        className={`badge ${
                          b.status === "exceeded"
                            ? "badge-critical"
                            : b.status === "warning"
                              ? "badge-warning"
                              : "badge-positive"
                        }`}
                      >
                        {b.utilization}% ({b.status})
                      </span>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDeleteBudget(b._id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${Math.min(100, b.utilization)}%`, background: barColor }}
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
          <h3>Savings Goals Tracker</h3>
        </div>
        {!goals.length ? (
          <div className="empty-state">Create a savings goal above to track milestones.</div>
        ) : (
          <div className="grid-3">
            {goals.map((g) => {
              const pct = Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100));
              return (
                <div
                  key={g._id}
                  style={{
                    border: "1px solid var(--border)",
                    borderRadius: 12,
                    padding: 16,
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                    <strong>{g.title}</strong>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDeleteGoal(g._id)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                  <div style={{ fontSize: "0.85rem", color: "#64748b" }}>
                    {formatCurrency(g.currentAmount, currency)} /{" "}
                    {formatCurrency(g.targetAmount, currency)} ({pct}%)
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${pct}%`, background: "#0284c7" }}
                    />
                  </div>
                  {g.deadline && (
                    <span style={{ fontSize: "0.78rem", color: "#64748b" }}>
                      Target date: {formatDate(g.deadline)}
                    </span>
                  )}
                  <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleContributeGoal(g, 1000)}
                    >
                      +1,000
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleContributeGoal(g, 5000)}
                    >
                      +5,000
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
