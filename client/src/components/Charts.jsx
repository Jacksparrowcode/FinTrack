import { formatCurrency } from "../utils/format.js";

const PALETTE = ["#4f46e5", "#059669", "#0284c7", "#d97706", "#db2777", "#7c3aed", "#0d9488"];

export function MonthlyCashflowChart({ data = [], currency = "INR" }) {
  if (!data.length) {
    return <div className="empty-state">No monthly data available yet.</div>;
  }

  const maxVal = Math.max(
    1,
    ...data.flatMap((d) => [d.income || 0, d.expense || 0, d.savings || 0])
  );
  const chartHeight = 200;

  return (
    <div>
      <div style={{ display: "flex", gap: 16, marginBottom: 14, fontSize: "0.8rem", color: "#64748b" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <i style={{ width: 10, height: 10, borderRadius: 3, background: "#059669", display: "inline-block" }} />
          Income
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <i style={{ width: 10, height: 10, borderRadius: 3, background: "#dc2626", display: "inline-block" }} />
          Expenses
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <i style={{ width: 10, height: 10, borderRadius: 3, background: "#0284c7", display: "inline-block" }} />
          Savings
        </span>
      </div>

      <div style={{ overflowX: "auto" }}>
        <svg
          viewBox={`0 0 ${Math.max(460, data.length * 88)} ${chartHeight + 38}`}
          style={{ width: "100%", height: 240, display: "block" }}
        >
          {[0.25, 0.5, 0.75, 1].map((step) => {
            const y = chartHeight - step * (chartHeight - 16);
            return (
              <line
                key={step}
                x1="8"
                x2={Math.max(460, data.length * 88) - 8}
                y1={y}
                y2={y}
                stroke="#e2e8f0"
                strokeDasharray="4 4"
              />
            );
          })}

          {data.map((bucket, idx) => {
            const groupX = idx * 88 + 22;
            const bars = [
              { val: bucket.income, color: "#059669", label: "Income" },
              { val: bucket.expense, color: "#dc2626", label: "Expense" },
              { val: bucket.savings, color: "#0284c7", label: "Savings" },
            ];

            return (
              <g key={bucket.key}>
                {bars.map((b, bIdx) => {
                  const h = Math.max(2, ((b.val || 0) / maxVal) * (chartHeight - 20));
                  const x = groupX + bIdx * 18;
                  const y = chartHeight - h;
                  return (
                    <rect
                      key={b.label}
                      x={x}
                      y={y}
                      width="14"
                      height={h}
                      rx="4"
                      fill={b.color}
                    >
                      <title>{`${bucket.label} ${b.label}: ${formatCurrency(b.val, currency)}`}</title>
                    </rect>
                  );
                })}
                <text
                  x={groupX + 24}
                  y={chartHeight + 22}
                  textAnchor="middle"
                  fontSize="11"
                  fill="#64748b"
                >
                  {bucket.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export function CategoryBreakdownChart({ items = [], currency = "INR", emptyText = "No expense data" }) {
  if (!items.length) {
    return <div className="empty-state">{emptyText}</div>;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {items.slice(0, 7).map((item, idx) => {
        const color = PALETTE[idx % PALETTE.length];
        return (
          <div key={item.category}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "0.86rem",
                marginBottom: 5,
              }}
            >
              <span style={{ fontWeight: 600 }}>{item.category}</span>
              <span style={{ color: "#475569" }}>
                {formatCurrency(item.amount, currency)} ({item.percentage}%)
              </span>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${Math.min(100, item.percentage)}%`, background: color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
