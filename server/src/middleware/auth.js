import jwt from "jsonwebtoken";
import User from "../models/User.js";

/**
 * Verifies Bearer JWT token and attaches authenticated user to req.user.
 */
export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Authentication token required" });
    }

    const token = authHeader.slice(7).trim();
    const secret = process.env.JWT_SECRET || "fintrack_dev_secret_change_in_production";
    const decoded = jwt.verify(token, secret);

    const user = await User.findById(decoded.userId).lean();
    if (!user) {
      return res.status(401).json({ message: "User no longer exists" });
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Invalid or expired token" });
    }
    next(err);
  }
}
