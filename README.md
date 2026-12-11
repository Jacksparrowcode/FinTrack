# FinTrack — Personal Finance Management Platform

A full-stack **MERN** (`MongoDB`, `Express.js`, `React.js`, `Node.js`) personal finance platform for tracking income, expenses, savings, and monthly budgets with interactive analytics and automated spending insights.

## Features

- **Authentication & User Profiles**: JWT-based sign-up/login with configurable currency (`INR`, `USD`, `EUR`, `GBP`) and monthly savings targets.
- **Dashboard Overview**: Real-time KPI summary cards (total income, expenses, monthly savings, net cashflow), 6-month cashflow chart, top expense categories, budget health, and recent ledger entries.
- **Transaction Management**: Full CRUD for `income`, `expense`, and `savings` entries with search, type/category/month filters, and CSV export.
- **Analytics**: Multi-month Income vs. Expense vs. Savings visualization, category breakdowns, and month-by-month cashflow ledger.
- **Budget Planning & Savings Goals**: Monthly category budgets with utilization tracking (`healthy`, `warning`, `exceeded`) plus milestone-based savings goals.
- **Spending Insights**: Automated rules engine highlighting top expense drivers, month-over-month spending shifts, budget alerts, and savings-rate benchmarks.

## Tech Stack

- **Frontend**: React 18, Vite, Lucide Icons, custom responsive CSS & SVG charts
- **Backend**: Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `cors`, `morgan`
- **Database**: MongoDB
- **Testing**: Node.js built-in test runner (`node --test`) for analytics unit tests and REST API integration tests

## Project Structure

```text
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── api/            # Fetch API client with JWT token handling
│   │   ├── components/     # Layout, AuthPage, Charts, SummaryCards, TransactionModal
│   │   ├── context/        # AuthContext
│   │   ├── pages/          # Overview, Transactions, Analytics, Budgets, Insights
│   │   └── utils/          # Currency, date, and CSV export helpers
├── server/                 # Node.js + Express.js REST API
│   ├── src/
│   │   ├── config/         # MongoDB connection
│   │   ├── controllers/    # Auth, Transactions, Budgets, SavingsGoals, Dashboard
│   │   ├── middleware/     # JWT auth guard and centralized error handler
│   │   ├── models/         # Mongoose schemas (User, Transaction, Budget, SavingsGoal)
│   │   ├── routes/         # Express route modules
│   │   ├── seed/           # Demo dataset seeder
│   │   └── utils/          # Validation & pure analytics/insights engine
│   └── tests/              # Unit & API integration tests
└── package.json            # Root convenience scripts
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- MongoDB running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection string

### 1. Install Dependencies

```bash
npm run install:all
```

### 2. Configure Environment Variables

Create `server/.env` from `server/.env.example`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/fintrack
JWT_SECRET=your_strong_jwt_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### 3. Seed Demo Data (Optional)

```bash
npm run seed
```

Demo login created by seed script:
- **Email**: `demo@fintrack.app`
- **Password**: `Demo@1234`

### 4. Run in Development

Start the Express API server and React Vite dev server in separate terminals:

```bash
npm run dev:server
npm run dev:client
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api`

### 5. Run Tests & Production Build

```bash
npm test
npm run build
```

## RESTful API Endpoints

| Method | Endpoint | Description | Auth |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Service health check | Public |
| `GET` | `/api/meta` | Supported types, categories, payment methods | Public |
| `POST` | `/api/auth/register` | Register a new user | Public |
| `POST` | `/api/auth/login` | Authenticate user and issue JWT | Public |
| `POST` | `/api/auth/demo` | Auto-seed (if needed) & sign in as demo user | Public |
| `GET` | `/api/auth/profile` | Fetch current user profile | Bearer JWT |
| `PUT` | `/api/auth/profile` | Update currency or savings target | Bearer JWT |
| `GET` | `/api/dashboard/overview` | Consolidated KPIs, trends, budgets, insights | Bearer JWT |
| `GET` | `/api/transactions` | Filterable & paginated transactions | Bearer JWT |
| `POST` | `/api/transactions` | Create income, expense, or savings entry | Bearer JWT |
| `PUT` | `/api/transactions/:id` | Update a transaction | Bearer JWT |
| `DELETE` | `/api/transactions/:id` | Delete a transaction | Bearer JWT |
| `GET` | `/api/budgets` | Monthly budgets with actual spent metrics | Bearer JWT |
| `POST` | `/api/budgets` | Create or update category budget for a month | Bearer JWT |
| `DELETE` | `/api/budgets/:id` | Delete a category budget | Bearer JWT |
| `GET` | `/api/goals` | List savings goals | Bearer JWT |
| `POST` | `/api/goals` | Create a savings goal | Bearer JWT |
| `PUT` | `/api/goals/:id` | Update savings goal progress | Bearer JWT |
| `DELETE` | `/api/goals/:id` | Delete a savings goal | Bearer JWT |

## Free Cloud Deployment (MongoDB Atlas + Render + Vercel)

1. **Database — MongoDB Atlas (Free M0)**:
   - Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas), add a database user, allow Network Access (`0.0.0.0/0`), and copy the connection string (`MONGO_URI`).
2. **Backend — Render (Web Service)**:
   - Connect this repository on [Render](https://render.com) (uses `render.yaml` automatically, or set **Root Directory** = `server`, **Build Command** = `npm install`, **Start Command** = `npm start`).
   - Add environment variables: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your Vercel frontend URL).
3. **Frontend — Vercel**:
   - Import this repository on [Vercel](https://vercel.com), set **Root Directory** = `client` (Framework: `Vite`).
   - Add environment variable: `VITE_API_URL=https://<your-render-service>.onrender.com/api`.
   - Deploy and update `CLIENT_URL` on Render to match your live Vercel domain.

