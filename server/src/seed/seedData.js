import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { ensureDemoAccount } from "./seedHelper.js";

async function seed() {
  await connectDB();
  await ensureDemoAccount({ resetExisting: true });
  console.log("Seeded FinTrack demo account: demo@fintrack.app / Demo@1234");
  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error("Seed failed:", err);
  await mongoose.disconnect();
  process.exit(1);
});
