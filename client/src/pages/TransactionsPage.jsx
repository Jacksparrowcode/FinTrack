import { useCallback, useEffect, useState } from "react";
import { Download, Pencil, Search, Trash2 } from "lucide-react";
import { api } from "../api/client.js";
import { exportTransactionsCsv, formatCurrency, formatDate } from "../utils/format.js";

export default function TransactionsPage({
  month,
  year,
  currency,
  refreshToken,
  onEditTransaction,
  onDataChanged,
}) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [scopeMonthOnly, setScopeMonthOnly] = useState(true);

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        type: typeFilter,
        category: categoryFilter,
        search,
        limit: 100,
      };
      if (scopeMonthOnly) {
        params.month = month;
        params.year = year;
      }
      const data = await api.listTransactions(params);
      setTransactions(data.transactions || []);
    } finally {
      setLoading(false);
    }
  }, [typeFilter, categoryFilter, search, scopeMonthOnly, month, year]);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions, refreshToken]);

  async function handleDelete(id) {
    await api.deleteTransaction(id);
    await loadTransactions();
    onDataChanged();
  }

  const uniqueCategories = Array.from(new Set(transactions.map((t) => t.category))).sort();

  return (
    <div className="card">
      <div className="card-header" style={{ flexWrap: "wrap" }}>
        <div>
          <h3>Transaction Management</h3>
          <p style={{ fontSize: "0.82rem", color: "#64748b" }}>
            Search, filter, update, or export income, expense, and savings records
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={!transactions.length}
          onClick={() => exportTransactionsCsv(transactions)}
        >
          <Download size={15} />
          <span>Export CSV</span>
        </button>
      </div>

      <div
        style={{
          display: "flex",
          gap: 10,
          flexWrap: "wrap",
          marginBottom: 18,
          alignItems: "center",
        }}
      >
        <div style={{ position: "relative", flex: "1 1 220px" }}>
          <Search
            size={15}
            style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: "#64748b" }}
          />
          <input
            className="input"
            style={{ width: "100%", paddingLeft: 34 }}
            placeholder="Search description, category, or payment method..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="select"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="all">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
          <option value="savings">Savings</option>
        </select>

        <select
          className="select"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="all">All Categories</option>
          {uniqueCategories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.85rem" }}>
          <input
            type="checkbox"
            checked={scopeMonthOnly}
            onChange={(e) => setScopeMonthOnly(e.target.checked)}
          />
          Selected month only
        </label>
      </div>

      {loading ? (
        <div className="empty-state">Loading transactions...</div>
      ) : !transactions.length ? (
        <div className="empty-state">No matching transactions found.</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Category</th>
                <th>Description</th>
                <th>Method</th>
                <th style={{ textAlign: "right" }}>Amount</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx._id}>
                  <td>{formatDate(tx.date)}</td>
                  <td>
                    <span className={`badge badge-${tx.type}`}>{tx.type}</span>
                  </td>
                  <td style={{ fontWeight: 600 }}>{tx.category}</td>
                  <td style={{ color: "#64748b" }}>{tx.description || "—"}</td>
                  <td>{tx.paymentMethod || "—"}</td>
                  <td style={{ textAlign: "right", fontWeight: 600 }}>
                    {tx.type === "expense" ? "-" : "+"}
                    {formatCurrency(tx.amount, currency)}
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <div style={{ display: "inline-flex", gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        title="Edit"
                        onClick={() => onEditTransaction(tx)}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        title="Delete"
                        onClick={() => handleDelete(tx._id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
