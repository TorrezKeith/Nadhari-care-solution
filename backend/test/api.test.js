import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "nadhari-"));
process.env.DATA_DIR = tmp;
process.env.JWT_SECRET = "test-secret";
process.env.ADMIN_EMAIL = "admin@test.com";

const { openDb } = await import("../src/db.js");
const { createApp } = await import("../src/app.js");
const { hashPassword } = await import("../src/security.js");

let server, base, db;
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), crypto.randomBytes(200)]);

async function api(method, url, { token, body, raw } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers["Content-Type"] = "application/json";
  const res = await fetch(base + url, {
    method,
    headers,
    body: raw ?? (body ? JSON.stringify(body) : undefined),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { status: res.status, json, res };
}

before(async () => {
  db = openDb();
  db.prepare("INSERT INTO users (id,email,password_hash,role) VALUES (?,?,?,'admin')")
    .run("admin-1", "admin@test.com", await hashPassword("adminpass"));
  server = createApp(db).listen(0);
  await new Promise((r) => server.once("listening", r));
  base = `http://localhost:${server.address().port}`;
});
after(() => { server.close(); fs.rmSync(tmp, { recursive: true, force: true }); });

let customerToken, adminToken, listingId, imageUrl;

test("signup, duplicate and validation", async () => {
  const a = await api("POST", "/api/auth/signup", { body: { email: "Jane@Test.com", password: "secret1" } });
  assert.equal(a.status, 201);
  assert.equal(a.json.user.email, "jane@test.com");
  assert.equal(a.json.user.role, "customer");
  customerToken = a.json.token;
  assert.equal((await api("POST", "/api/auth/signup", { body: { email: "jane@test.com", password: "secret1" } })).status, 409);
  assert.equal((await api("POST", "/api/auth/signup", { body: { email: "x@test.com", password: "123" } })).status, 400);
  assert.equal((await api("POST", "/api/auth/signup", { body: { email: "admin@test.com", password: "secret1" } })).status, 409);
});

test("login and /me", async () => {
  assert.equal((await api("POST", "/api/auth/login", { body: { email: "jane@test.com", password: "wrong" } })).status, 401);
  assert.equal((await api("POST", "/api/auth/login", { body: { email: "nobody@test.com", password: "x" } })).status, 401);
  const ok = await api("POST", "/api/auth/login", { body: { email: "jane@test.com", password: "secret1" } });
  assert.equal(ok.status, 200);
  const me = await api("GET", "/api/auth/me", { token: ok.json.token });
  assert.equal(me.json.user.email, "jane@test.com");
  assert.equal((await api("GET", "/api/auth/me", { token: ok.json.token + "x" })).status, 401);
  assert.equal((await api("GET", "/api/auth/me")).status, 401);
  const admin = await api("POST", "/api/auth/login", { body: { email: "admin@test.com", password: "adminpass" } });
  assert.equal(admin.json.user.role, "admin");
  adminToken = admin.json.token;
});

test("only admin can write listings and uploads", async () => {
  const body = { title: "BP Monitor", category: "Devices", condition: "Used: Good", price: 4500, location: "Nairobi" };
  assert.equal((await api("POST", "/api/listings", { body })).status, 401);
  assert.equal((await api("POST", "/api/listings", { token: customerToken, body })).status, 403);
  assert.equal((await api("POST", "/api/uploads", { token: customerToken, raw: JPEG })).status, 403);
});

test("image upload validates JPEG and is served", async () => {
  assert.equal((await api("POST", "/api/uploads", { token: adminToken, raw: Buffer.from("not an image") })).status, 400);
  const up = await api("POST", "/api/uploads", { token: adminToken, raw: JPEG });
  assert.equal(up.status, 201);
  imageUrl = up.json.url;
  const img = await fetch(base + imageUrl);
  assert.equal(img.status, 200);
  assert.equal(img.headers.get("content-type"), "image/jpeg");
  assert.equal((await fetch(base + "/uploads/../../etc/passwd")).status, 404);
});

test("create, list, and delete a listing (also removes image)", async () => {
  const bad = await api("POST", "/api/listings", { token: adminToken, body: { title: "x", category: "Toys", condition: "New", price: 1 } });
  assert.equal(bad.status, 400);
  const created = await api("POST", "/api/listings", {
    token: adminToken,
    body: { title: "BP Monitor", category: "Devices", condition: "Used: Good", price: 4500, location: "Nairobi", description: "", image_url: imageUrl },
  });
  assert.equal(created.status, 201);
  listingId = created.json.listing.id;
  assert.equal(created.json.listing.description, "No additional details provided.");
  assert.equal(created.json.listing.image_url, imageUrl);

  const list = await api("GET", "/api/listings");
  assert.equal(list.json.listings.length, 1);

  assert.equal((await api("DELETE", `/api/listings/${listingId}`, { token: customerToken })).status, 403);
  assert.equal((await api("DELETE", `/api/listings/${listingId}`, { token: adminToken })).status, 200);
  assert.equal((await api("DELETE", `/api/listings/${listingId}`, { token: adminToken })).status, 404);
  await new Promise((r) => setTimeout(r, 100));
  assert.equal((await fetch(base + imageUrl)).status, 404);
});

test("orders use server-side prices and are private per user", async () => {
  const c = await api("POST", "/api/listings", {
    token: adminToken,
    body: { title: "Gloves", category: "Consumables", condition: "New, sealed", price: 1000 },
  });
  const id = c.json.listing.id;
  assert.equal((await api("POST", "/api/orders", { body: { items: [{ id, quantity: 1 }] } })).status, 401);
  const o = await api("POST", "/api/orders", {
    token: customerToken,
    body: { items: [{ id, quantity: 3, price: 1 }, { id: "ghost", quantity: 5 }] },
  });
  assert.equal(o.status, 201);
  assert.equal(o.json.order.total, 3000); // client-sent price ignored, ghost item dropped
  const mine = await api("GET", "/api/orders", { token: customerToken });
  assert.equal(mine.json.orders.length, 1);
  assert.equal(mine.json.orders[0].items[0].title, "Gloves");
  assert.equal((await api("GET", "/api/orders", { token: adminToken })).json.orders.length, 0);
  assert.equal((await api("POST", "/api/orders", { token: customerToken, body: { items: [] } })).status, 400);
});

test("password reset flow", async () => {
  const logs = [];
  const orig = console.log;
  console.log = (...a) => logs.push(a.join(" "));
  const f = await api("POST", "/api/auth/forgot", { body: { email: "jane@test.com" } });
  const ghost = await api("POST", "/api/auth/forgot", { body: { email: "ghost@test.com" } });
  console.log = orig;
  assert.equal(f.status, 200);
  assert.equal(ghost.status, 200);
  const token = logs.join("\n").match(/\?reset=([\w-]+)/)[1];
  assert.equal((await api("POST", "/api/auth/reset", { body: { token: "bogus", password: "newpass1" } })).status, 400);
  assert.equal((await api("POST", "/api/auth/reset", { body: { token, password: "123" } })).status, 400);
  const r = await api("POST", "/api/auth/reset", { body: { token, password: "newpass1" } });
  assert.equal(r.status, 200);
  assert.equal((await api("POST", "/api/auth/reset", { body: { token, password: "another1" } })).status, 400); // single use
  assert.equal((await api("POST", "/api/auth/login", { body: { email: "jane@test.com", password: "secret1" } })).status, 401);
  assert.equal((await api("POST", "/api/auth/login", { body: { email: "jane@test.com", password: "newpass1" } })).status, 200);
});

test("body size limit and unknown routes", async () => {
  const big = await api("POST", "/api/auth/login", { body: { email: "a@b.co", password: "x".repeat(300_000) } });
  assert.equal(big.status, 413);
  assert.equal((await api("GET", "/api/nope")).status, 404);
  assert.equal((await api("GET", "/api/health")).status, 200);
});
