import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { ensureDemoAccount } from "../seed/seedHelper.js";
import { isValidEmail, parseNonNegativeNumber } from "../utils/validate.js";

function signToken(userId) {
  const secret = process.env.JWT_SECRET || "fintrack_dev_secret_change_in_production";
  const expiresIn = process.env.JWT_EXPIRES_IN || "7d";
  return jwt.sign({ userId }, secret, { expiresIn });
}

function serializeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    currency: user.currency,
    monthlySavingsTarget: user.monthlySavingsTarget,
  };
}

export async function register(req, res, next) {
  try {
    const { name, email, password, currency, monthlySavingsTarget } = req.body;

    if (!name || typeof name !== "string" || name.trim().length < 2) {
      return res.status(400).json({ message: "Name must be at least 2 characters" });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: "Please provide a valid email address" });
    }
    if (!password || typeof password !== "string" || password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      currency: currency || "INR",
      monthlySavingsTarget:
        monthlySavingsTarget !== undefined
          ? parseNonNegativeNumber(monthlySavingsTarget, "Monthly savings target")
          : 15000,
    });

    const token = signToken(user._id);
    res.status(201).json({ token, user: serializeUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!isValidEmail(email) || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+passwordHash");
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = signToken(user._id);
    res.json({ token, user: serializeUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function demoLogin(_req, res, next) {
  try {
    const user = await ensureDemoAccount();
    const token = signToken(user._id);
    res.json({ token, user: serializeUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function getProfile(req, res) {
  res.json({ user: serializeUser(req.user) });
}

export async function updateProfile(req, res, next) {
  try {
    const updates = {};
    if (req.body.name !== undefined) {
      if (typeof req.body.name !== "string" || req.body.name.trim().length < 2) {
        return res.status(400).json({ message: "Name must be at least 2 characters" });
      }
      updates.name = req.body.name.trim();
    }
    if (req.body.currency !== undefined) {
      updates.currency = req.body.currency;
    }
    if (req.body.monthlySavingsTarget !== undefined) {
      updates.monthlySavingsTarget = parseNonNegativeNumber(
        req.body.monthlySavingsTarget,
        "Monthly savings target"
      );
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    res.json({ user: serializeUser(user) });
  } catch (err) {
    next(err);
  }
}
