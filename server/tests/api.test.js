import assert from "node:assert/strict";
import http from "node:http";
import { after, before, describe, it } from "node:test";
import jwt from "jsonwebtoken";
import { createApp } from "../src/app.js";
import User from "../src/models/User.js";
import Transaction from "../src/models/Transaction.js";

describe("FinTrack REST API Integration Tests", () => {
  let server;
  let baseUrl;
  const originalUserFindById = User.findById;
  const originalTxCreate = Transaction.create;

  before(async () => {
    process.env.NODE_ENV = "test";
    const app = createApp();
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    User.findById = originalUserFindById;
    Transaction.create = originalTxCreate;
    await new Promise((resolve) => server.close(resolve));
  });

  it("GET /api/health returns 200 OK", async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, "ok");
    assert.equal(body.service, "FinTrack API");
  });

  it("GET /api/meta returns supported transaction types and categories", async () => {
    const res = await fetch(`${baseUrl}/api/meta`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.deepEqual(body.types, ["income", "expense", "savings"]);
    assert.ok(Array.isArray(body.categories) && body.categories.length > 0);
  });

  it("rejects unauthenticated requests to protected routes with 401", async () => {
    const res = await fetch(`${baseUrl}/api/transactions`);
    assert.equal(res.status, 401);
    const body = await res.json();
    assert.match(body.message, /token/i);
  });

  it("validates registration payloads before hitting database", async () => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "A", email: "bad-email", password: "123" }),
    });
    assert.equal(res.status, 400);
  });

  it("creates a transaction when authenticated and rejects invalid amounts", async () => {
    const fakeUser = {
      _id: "507f1f77bcf86cd799439011",
      name: "Test User",
      email: "test@fintrack.app",
      currency: "INR",
      monthlySavingsTarget: 15000,
    };

    User.findById = () => ({
      lean: async () => fakeUser,
    });
    Transaction.create = async (payload) => ({
      _id: "507f1f77bcf86cd799439099",
      ...payload,
    });

    const token = jwt.sign(
      { userId: fakeUser._id },
      process.env.JWT_SECRET || "fintrack_dev_secret_change_in_production"
    );

    const badRes = await fetch(`${baseUrl}/api/transactions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ type: "expense", amount: -50, category: "Dining" }),
    });
    assert.equal(badRes.status, 400);

    const okRes = await fetch(`${baseUrl}/api/transactions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        type: "expense",
        amount: 450,
        category: "Dining",
        description: "Lunch",
      }),
    });
    assert.equal(okRes.status, 201);
    const created = await okRes.json();
    assert.equal(created.transaction.amount, 450);
    assert.equal(created.transaction.category, "Dining");
  });

  it("returns 404 JSON for unknown routes", async () => {
    const res = await fetch(`${baseUrl}/api/unknown-endpoint`);
    assert.equal(res.status, 404);
  });
});
