function resolveApiBase() {
  const raw = (import.meta.env.VITE_API_URL || "/api").trim().replace(/\/+$/, "");
  if (raw.startsWith("/") || raw.endsWith("/api")) return raw;
  return `${raw}/api`;
}

const API_BASE = resolveApiBase();

const TOKEN_KEY = "fintrack_token";

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getMeta: () => request("/meta"),
  register: (payload) =>
    request("/auth/register", { method: "POST", body: JSON.stringify(payload) }),
  login: (payload) =>
    request("/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  demoLogin: () => request("/auth/demo", { method: "POST" }),
  getProfile: () => request("/auth/profile"),
  updateProfile: (payload) =>
    request("/auth/profile", { method: "PUT", body: JSON.stringify(payload) }),

  getDashboardOverview: (month, year, months = 6) =>
    request(`/dashboard/overview?month=${month}&year=${year}&months=${months}`),

  listTransactions: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "" && v !== "all") qs.set(k, String(v));
    });
    return request(`/transactions?${qs.toString()}`);
  },
  createTransaction: (payload) =>
    request("/transactions", { method: "POST", body: JSON.stringify(payload) }),
  updateTransaction: (id, payload) =>
    request(`/transactions/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteTransaction: (id) => request(`/transactions/${id}`, { method: "DELETE" }),

  listBudgets: (month, year) => request(`/budgets?month=${month}&year=${year}`),
  upsertBudget: (payload) =>
    request("/budgets", { method: "POST", body: JSON.stringify(payload) }),
  deleteBudget: (id) => request(`/budgets/${id}`, { method: "DELETE" }),

  listGoals: () => request("/goals"),
  createGoal: (payload) =>
    request("/goals", { method: "POST", body: JSON.stringify(payload) }),
  updateGoal: (id, payload) =>
    request(`/goals/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteGoal: (id) => request(`/goals/${id}`, { method: "DELETE" }),
};
