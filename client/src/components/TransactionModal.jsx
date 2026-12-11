import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { toInputDate } from "../utils/format.js";

const DEFAULT_CATEGORIES = {
  income: ["Salary", "Freelance", "Investments", "Bonus", "Other Income"],
  expense: [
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
  ],
  savings: ["Emergency Fund", "Retirement", "Goal Deposit", "Investments"],
};

const PAYMENT_METHODS = ["UPI", "Bank Transfer", "Credit Card", "Debit Card", "Cash", "Auto-Debit"];

export default function TransactionModal({ isOpen, initialData, onClose, onSave }) {
  const [type, setType] = useState("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Groceries");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(toInputDate());
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError("");
    if (initialData) {
      setType(initialData.type);
      setAmount(String(initialData.amount));
      setCategory(initialData.category);
      setDescription(initialData.description || "");
      setDate(toInputDate(initialData.date));
      setPaymentMethod(initialData.paymentMethod || "UPI");
    } else {
      setType("expense");
      setAmount("");
      setCategory("Groceries");
      setDescription("");
      setDate(toInputDate());
      setPaymentMethod("UPI");
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const categories = DEFAULT_CATEGORIES[type] || DEFAULT_CATEGORIES.expense;

  function handleTypeChange(nextType) {
    setType(nextType);
    const list = DEFAULT_CATEGORIES[nextType] || [];
    if (!list.includes(category)) {
      setCategory(list[0] || "Other");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await onSave({
        type,
        amount: Number(amount),
        category,
        description,
        date,
        paymentMethod,
      });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="card-header">
          <h3>{initialData ? "Edit Transaction" : "Add Transaction"}</h3>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {error && (
          <div className="error-banner" style={{ marginBottom: 14 }}>
            {error}
          </div>
        )}

        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="field">
            <label>Transaction Type</label>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
              {["income", "expense", "savings"].map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`btn ${type === t ? "btn-primary" : "btn-secondary"}`}
                  style={{ textTransform: "capitalize" }}
                  onClick={() => handleTypeChange(t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="grid-2" style={{ gap: 12 }}>
            <div className="field">
              <label>Amount</label>
              <input
                className="input"
                type="number"
                step="0.01"
                min="0.01"
                required
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>

            <div className="field">
              <label>Date</label>
              <input
                className="input"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          <div className="grid-2" style={{ gap: 12 }}>
            <div className="field">
              <label>Category</label>
              <select
                className="select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Payment Method</label>
              <select
                className="select"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                {PAYMENT_METHODS.map((pm) => (
                  <option key={pm} value={pm}>
                    {pm}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="field">
            <label>Description</label>
            <input
              className="input"
              type="text"
              maxLength={200}
              placeholder="Optional note (e.g. Monthly groceries)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 6 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : initialData ? "Update Transaction" : "Save Transaction"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
