import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import express from "express";
import morgan from "morgan";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { TRANSACTION_CATEGORIES, TRANSACTION_TYPES } from "./models/Transaction.js";
import authRoutes from "./routes/authRoutes.js";
import budgetRoutes from "./routes/budgetRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import savingsGoalRoutes from "./routes/savingsGoalRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";

export function createApp() {
  const app = express();
  const allowedOrigins = (process.env.CLIENT_URL || "")
    .split(",")
    .map((url) => url.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  app.use(
    cors({
      origin: allowedOrigins.length
        ? (origin, callback) => {
            if (!origin || allowedOrigins.includes(origin.replace(/\/+$/, ""))) {
              callback(null, true);
            } else {
              callback(new Error("CORS origin not allowed"));
            }
          }
        : "*",
      credentials: true,
    })
  );
  app.use(express.json({ limit: "1mb" }));

  if (process.env.NODE_ENV !== "test") {
    app.use(morgan("dev"));
  }

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", service: "FinTrack API", timestamp: new Date().toISOString() });
  });

  app.get("/api/meta", (_req, res) => {
    res.json({
      types: TRANSACTION_TYPES,
      categories: TRANSACTION_CATEGORIES,
      paymentMethods: ["Bank Transfer", "UPI", "Credit Card", "Debit Card", "Cash", "Auto-Debit"],
      currencies: ["INR", "USD", "EUR", "GBP"],
    });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/transactions", transactionRoutes);
  app.use("/api/budgets", budgetRoutes);
  app.use("/api/goals", savingsGoalRoutes);
  app.use("/api/dashboard", dashboardRoutes);

  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const clientDistPath = path.resolve(__dirname, "../../client/dist");
  if (
    process.env.NODE_ENV === "production" &&
    fs.existsSync(path.join(clientDistPath, "index.html"))
  ) {
    app.use(express.static(clientDistPath));
    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api")) return next();
      res.sendFile(path.join(clientDistPath, "index.html"));
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export default createApp();
