import bcrypt from "bcryptjs";
import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import Budget from "../models/Budget.js";
import SavingsGoal from "../models/SavingsGoal.js";
import Transaction from "../models/Transaction.js";
import User from "../models/User.js";

function dateInOffsetMonth(monthsAgo, day) {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() - monthsAgo, day, 10, 30, 0);
}

async function seed() {
  await connectDB();

  const demoEmail = "demo@fintrack.app";
  let user = await User.findOne({ email: demoEmail });
  if (!user) {
    const passwordHash = await bcrypt.hash("Demo@1234", 10);
    user = await User.create({
      name: "Aarav Sharma",
      email: demoEmail,
      passwordHash,
      currency: "INR",
      monthlySavingsTarget: 25000,
    });
  }

  await Promise.all([
    Transaction.deleteMany({ user: user._id }),
    Budget.deleteMany({ user: user._id }),
    SavingsGoal.deleteMany({ user: user._id }),
  ]);

  const transactions = [];
  for (let m = 5; m >= 0; m -= 1) {
    transactions.push(
      {
        user: user._id,
        type: "income",
        amount: 95000,
        category: "Salary",
        description: "Monthly Software Engineer Salary",
        date: dateInOffsetMonth(m, 1),
        paymentMethod: "Bank Transfer",
      },
      {
        user: user._id,
        type: "income",
        amount: m % 2 === 0 ? 14500 : 8000,
        category: "Freelance",
        description: "UI Consulting & Sprint Retainer",
        date: dateInOffsetMonth(m, 14),
        paymentMethod: "Bank Transfer",
      },
      {
        user: user._id,
        type: "expense",
        amount: 22000,
        category: "Housing",
        description: "Apartment Monthly Rent",
        date: dateInOffsetMonth(m, 3),
        paymentMethod: "Bank Transfer",
      },
      {
        user: user._id,
        type: "expense",
        amount: 8200 + m * 250,
        category: "Groceries",
        description: "Weekly Fresh Produce & Pantry",
        date: dateInOffsetMonth(m, 7),
        paymentMethod: "UPI",
      },
      {
        user: user._id,
        type: "expense",
        amount: 3400 + (m === 0 ? 1400 : 0),
        category: "Utilities",
        description: "Electricity, Fiber Internet & Mobile",
        date: dateInOffsetMonth(m, 10),
        paymentMethod: "Auto-Debit",
      },
      {
        user: user._id,
        type: "expense",
        amount: 4600 + (m === 0 ? 2200 : 500),
        category: "Dining",
        description: "Restaurants & Coffee Catchups",
        date: dateInOffsetMonth(m, 16),
        paymentMethod: "Credit Card",
      },
      {
        user: user._id,
        type: "expense",
        amount: 3900,
        category: "Transportation",
        description: "Metro Pass, Fuel & Cab Rides",
        date: dateInOffsetMonth(m, 18),
        paymentMethod: "UPI",
      },
      {
        user: user._id,
        type: "expense",
        amount: 2400,
        category: "Subscriptions",
        description: "Cloud Storage, Streaming & Music",
        date: dateInOffsetMonth(m, 20),
        paymentMethod: "Credit Card",
      },
      {
        user: user._id,
        type: "savings",
        amount: 20000,
        category: "Emergency Fund",
        description: "Automated Monthly Liquid Fund SIP",
        date: dateInOffsetMonth(m, 5),
        paymentMethod: "Auto-Debit",
      },
      {
        user: user._id,
        type: "savings",
        amount: 8000,
        category: "Goal Deposit",
        description: "Index Fund & Goal Allocation",
        date: dateInOffsetMonth(m, 22),
        paymentMethod: "Bank Transfer",
      }
    );
  }

  await Transaction.insertMany(transactions);

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  await Budget.insertMany([
    { user: user._id, category: "Housing", limitAmount: 23000, month: currentMonth, year: currentYear },
    { user: user._id, category: "Groceries", limitAmount: 9500, month: currentMonth, year: currentYear },
    { user: user._id, category: "Dining", limitAmount: 6000, month: currentMonth, year: currentYear },
    { user: user._id, category: "Transportation", limitAmount: 5000, month: currentMonth, year: currentYear },
    { user: user._id, category: "Utilities", limitAmount: 4500, month: currentMonth, year: currentYear },
    { user: user._id, category: "Subscriptions", limitAmount: 3000, month: currentMonth, year: currentYear },
  ]);

  await SavingsGoal.insertMany([
    {
      user: user._id,
      title: "6-Month Emergency Fund",
      targetAmount: 300000,
      currentAmount: 195000,
      deadline: new Date(currentYear + 1, 5, 30),
      category: "Safety Net",
    },
    {
      user: user._id,
      title: "MacBook & Home Office Upgrade",
      targetAmount: 140000,
      currentAmount: 86000,
      deadline: new Date(currentYear + 1, 2, 15),
      category: "Equipment",
    },
    {
      user: user._id,
      title: "Annual Vacation Fund",
      targetAmount: 85000,
      currentAmount: 52000,
      deadline: new Date(currentYear + 1, 9, 1),
      category: "Travel",
    },
  ]);

  console.log("Seeded FinTrack demo account: demo@fintrack.app / Demo@1234");
  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error("Seed failed:", err);
  await mongoose.disconnect();
  process.exit(1);
});
