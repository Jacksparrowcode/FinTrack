/**
 * Shared validation helpers for FinTrack REST APIs.
 */

export function parsePositiveNumber(value, fieldName) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) {
    const err = new Error(`${fieldName} must be a positive number`);
    err.statusCode = 400;
    throw err;
  }
  return Math.round(num * 100) / 100;
}

export function parseNonNegativeNumber(value, fieldName) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) {
    const err = new Error(`${fieldName} must be zero or a positive number`);
    err.statusCode = 400;
    throw err;
  }
  return Math.round(num * 100) / 100;
}

export function parseMonthYear(monthParam, yearParam) {
  const now = new Date();
  const month = monthParam !== undefined ? Number(monthParam) : now.getMonth() + 1;
  const year = yearParam !== undefined ? Number(yearParam) : now.getFullYear();

  if (!Number.isInteger(month) || month < 1 || month > 12) {
    const err = new Error("Month must be an integer between 1 and 12");
    err.statusCode = 400;
    throw err;
  }
  if (!Number.isInteger(year) || year < 2000 || year > 2100) {
    const err = new Error("Year must be an integer between 2000 and 2100");
    err.statusCode = 400;
    throw err;
  }

  return { month, year };
}

export function isValidEmail(email) {
  return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}
