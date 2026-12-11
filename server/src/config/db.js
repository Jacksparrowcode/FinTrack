import mongoose from "mongoose";

/**
 * Connect to MongoDB using MONGO_URI from environment.
 */
export async function connectDB(uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/fintrack") {
  mongoose.set("strictQuery", true);
  const conn = await mongoose.connect(uri);
  return conn;
}
