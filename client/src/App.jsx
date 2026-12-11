import { useCallback, useEffect, useState } from "react";
import { api } from "./api/client.js";
import AuthPage from "./components/AuthPage.jsx";
import Layout from "./components/Layout.jsx";
import TransactionModal from "./components/TransactionModal.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import AnalyticsPage from "./pages/AnalyticsPage.jsx";
import BudgetsPage from "./pages/BudgetsPage.jsx";
import InsightsPage from "./pages/InsightsPage.jsx";
import OverviewPage from "./pages/OverviewPage.jsx";
import TransactionsPage from "./pages/TransactionsPage.jsx";

export default function App() {
  const { user, loading: authLoading, logout } = useAuth();
  const now = new Date();

  const [activeTab, setActiveTab] = useState("overview");
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [dashboard, setDashboard] = useState(null);
  const [loadingDashboard, setLoadingDashboard] = useState(false);
  const [error, setError] = useState("");
  const [refreshToken, setRefreshToken] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);

  const fetchDashboard = useCallback(async () => {
    if (!user) return;
    setLoadingDashboard(true);
    setError("");
    try {
      const data = await api.getDashboardOverview(month, year, 6);
      setDashboard(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingDashboard(false);
    }
  }, [user, month, year]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard, refreshToken]);

  function triggerRefresh() {
    setRefreshToken((n) => n + 1);
  }

  async function handleSaveTransaction(payload) {
    if (editingTx) {
      await api.updateTransaction(editingTx._id, payload);
    } else {
      await api.createTransaction(payload);
    }
    setEditingTx(null);
    triggerRefresh();
  }

  if (authLoading) {
    return (
      <div className="empty-state" style={{ paddingTop: 100 }}>
        Loading FinTrack...
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  const currency = user.currency || "INR";

  return (
    <>
      <Layout
        activeTab={activeTab}
        onTabChange={setActiveTab}
        month={month}
        year={year}
        onPeriodChange={(m, y) => {
          setMonth(m);
          setYear(y);
        }}
        onAddTransaction={() => {
          setEditingTx(null);
          setModalOpen(true);
        }}
        user={user}
        onLogout={logout}
      >
        {error && <div className="error-banner">{error}</div>}
        {loadingDashboard && !dashboard && (
          <div className="empty-state">Loading dashboard metrics...</div>
        )}

        {activeTab === "overview" && (
          <OverviewPage
            dashboard={dashboard}
            currency={currency}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === "transactions" && (
          <TransactionsPage
            month={month}
            year={year}
            currency={currency}
            refreshToken={refreshToken}
            onEditTransaction={(tx) => {
              setEditingTx(tx);
              setModalOpen(true);
            }}
            onDataChanged={triggerRefresh}
          />
        )}

        {activeTab === "analytics" && (
          <AnalyticsPage dashboard={dashboard} currency={currency} />
        )}

        {activeTab === "budgets" && (
          <BudgetsPage
            dashboard={dashboard}
            month={month}
            year={year}
            currency={currency}
            onDataChanged={triggerRefresh}
          />
        )}

        {activeTab === "insights" && (
          <InsightsPage dashboard={dashboard} currency={currency} />
        )}
      </Layout>

      <TransactionModal
        isOpen={modalOpen}
        initialData={editingTx}
        onClose={() => {
          setModalOpen(false);
          setEditingTx(null);
        }}
        onSave={handleSaveTransaction}
      />
    </>
  );
}
