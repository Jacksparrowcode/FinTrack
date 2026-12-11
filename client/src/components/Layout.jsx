import {
  ArrowLeftRight,
  BarChart3,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  PiggyBank,
  Plus,
  Wallet,
} from "lucide-react";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "transactions", label: "Transactions", icon: ArrowLeftRight },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "budgets", label: "Budget Planning", icon: PiggyBank },
  { id: "insights", label: "Spending Insights", icon: Lightbulb },
];

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export default function Layout({
  activeTab,
  onTabChange,
  month,
  year,
  onPeriodChange,
  onAddTransaction,
  user,
  onLogout,
  children,
}) {
  const currentYear = new Date().getFullYear();
  const years = [currentYear - 2, currentYear - 1, currentYear, currentYear + 1];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="brand">
            <div className="brand-icon">
              <Wallet size={20} />
            </div>
            <div>
              <h1>FinTrack</h1>
              <span>Personal Finance</span>
            </div>
          </div>

          <nav className="nav-list">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-item ${activeTab === item.id ? "active" : ""}`}
                  onClick={() => onTabChange(item.id)}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="user-pill">
            <strong>{user?.name}</strong>
            <span>{user?.email}</span>
          </div>
          <button
            type="button"
            className="nav-item"
            style={{ color: "#fca5a5" }}
            onClick={onLogout}
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-title">
            <h2>{NAV_ITEMS.find((i) => i.id === activeTab)?.label || "Dashboard"}</h2>
            <p>
              Tracking income, expenses, savings & budgets for {MONTHS[month - 1]} {year}
            </p>
          </div>

          <div className="topbar-actions">
            <select
              className="select"
              aria-label="Select Month"
              value={month}
              onChange={(e) => onPeriodChange(Number(e.target.value), year)}
            >
              {MONTHS.map((label, idx) => (
                <option key={label} value={idx + 1}>
                  {label}
                </option>
              ))}
            </select>

            <select
              className="select"
              aria-label="Select Year"
              value={year}
              onChange={(e) => onPeriodChange(month, Number(e.target.value))}
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>

            <button type="button" className="btn btn-primary" onClick={onAddTransaction}>
              <Plus size={17} />
              <span>Add Transaction</span>
            </button>
          </div>
        </header>

        <main className="content">{children}</main>
      </div>
    </div>
  );
}
