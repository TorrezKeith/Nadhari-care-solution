import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { config } from "./config.js";
import { uploadsDir } from "./db.js";
import {
  hashPassword,
  verifyPassword,
  signToken,
  verifyToken,
  sha256,
  createRateLimiter,
} from "./security.js";
import { sendMail } from "./mailer.js";

const CATEGORIES = ["Devices", "Consumables", "Furniture", "Lab Equipment"];
const MAX_QTY = 99;
const MAX_JSON_BYTES = 200 * 1024;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function createApp(db) {
  const authLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 30 });

  // ---------- helpers ----------
  const q = {
    userByEmail: db.prepare("SELECT * FROM users WHERE email = ?"),
    userById: db.prepare("SELECT * FROM users WHERE id = ?"),
    insertUser: db.prepare(
      "INSERT INTO users (id, email, password_hash, role) VALUES (?, ?, ?, ?)"
    ),
    setPassword: db.prepare("UPDATE users SET password_hash = ? WHERE id = ?"),
    listings: db.prepare("SELECT * FROM listings ORDER BY posted_at DESC"),
    listingById: db.prepare("SELECT * FROM listings WHERE id = ?"),
    insertListing: db.prepare(
      `INSERT INTO listings (id, title, category, condition, price, location, description, image_path)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ),
    deleteListing: db.prepare("DELETE FROM listings WHERE id = ?"),
    ordersByUser: db.prepare(
      "SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC, id DESC"
    ),
    insertOrder: db.prepare("INSERT INTO orders (user_id, items, total) VALUES (?, ?, ?)"),
    insertReset: db.prepare(
      "INSERT INTO reset_tokens (token_hash, user_id, expires_at) VALUES (?, ?, ?)"
    ),
    resetByHash: db.prepare("SELECT * FROM reset_tokens WHERE token_hash = ?"),
    deleteResetsForUser: db.prepare("DELETE FROM reset_tokens WHERE user_id = ?"),
  };

  const publicUser = (u) => ({ id: u.id, email: u.email, role: u.role });
  const imageUrl = (p) => (p ? `${config.publicUrl}/uploads/${p}` : null);
  const listingOut = (r) => ({
    id: r.id,
    title: r.title,
    category: r.category,
    condition: r.condition,
    price: r.price,
    location: r.location,
    description: r.description,
    image_url: imageUrl(r.image_path),
    posted_at: r.posted_at,
  });

  function currentUser(req) {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    const payload = verifyToken(token);
    if (!payload?.sub) return null;
    return q.userById.get(payload.sub) || null;
  }
  function requireUser(req) {
    const user = currentUser(req);
    if (!user) throw new HttpError(401, "Please log in.");
    return user;
  }
  function requireAdmin(req) {
    const user = requireUser(req);
    if (user.role !== "admin") throw new HttpError(403, "Admin access required.");
    return user;
  }

  function clientIp(req) {
    if (config.trustProxy) {
      const fwd = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
      if (fwd) return fwd;
    }
    return req.socket.remoteAddress || "unknown";
  }

  async function readBody(req, limit) {
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > limit * 10) req.destroy(); // stop absorbing an absurd upload
      else if (size <= limit) chunks.push(chunk);
      // Between limit and limit*10 we discard the bytes but keep reading,
      // so the client receives a clean 413 instead of a reset connection.
    }
    if (size > limit) throw new HttpError(413, "Request body is too large.");
    return Buffer.concat(chunks);
  }
  async function readJson(req) {
    const buf = await readBody(req, MAX_JSON_BYTES);
    if (!buf.length) return {};
    try {
      return JSON.parse(buf.toString("utf8"));
    } catch {
      throw new HttpError(400, "Invalid JSON.");
    }
  }

  function send(res, status, data, extraHeaders = {}) {
    const body = JSON.stringify(data);
    res.writeHead(status, {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Length": Buffer.byteLength(body),
      ...extraHeaders,
    });
    res.end(body);
  }

  function str(value, name, { min = 1, max = 500 } = {}) {
    const s = typeof value === "string" ? value.trim() : "";
    if (s.length < min) throw new HttpError(400, `${name} is required.`);
    if (s.length > max) throw new HttpError(400, `${name} is too long.`);
    return s;
  }

  function removeImageFile(file) {
    if (!file || !/^[0-9a-f-]{36}\.jpg$/.test(file)) return;
    fs.promises.unlink(path.join(uploadsDir, file)).catch(() => {});
  }

  // ---------- route handlers ----------
  const routes = [];
  const route = (method, pattern, handler) =>
    routes.push({ method, regex: new RegExp(`^${pattern}$`), handler });

  // Auth
  route("POST", "/api/auth/signup", async (req, res) => {
    const body = await readJson(req);
    const email = str(body.email, "Email", { max: 254 }).toLowerCase();
    const password = typeof body.password === "string" ? body.password : "";
    if (!EMAIL_RE.test(email)) throw new HttpError(400, "Enter a valid email address.");
    if (password.length < 6) throw new HttpError(400, "Your password needs at least 6 characters.");
    if (password.length > 200) throw new HttpError(400, "That password is too long.");
    if (email === config.adminEmail || q.userByEmail.get(email)) {
      throw new HttpError(409, "An account with this email already exists.");
    }
    const id = crypto.randomUUID();
    q.insertUser.run(id, email, await hashPassword(password), "customer");
    const user = q.userById.get(id);
    send(res, 201, { token: signToken({ sub: id }), user: publicUser(user) });
  });

  route("POST", "/api/auth/login", async (req, res) => {
    const body = await readJson(req);
    const email = String(body.email || "").trim().toLowerCase();
    const password = typeof body.password === "string" ? body.password : "";
    const user = q.userByEmail.get(email);
    // Always do one hash comparison so response time doesn't reveal which emails exist.
    const ok = await verifyPassword(
      password,
      user?.password_hash || "scrypt$00$00"
    ).catch(() => false);
    if (!user || !ok) throw new HttpError(401, "Incorrect email or password.");
    send(res, 200, { token: signToken({ sub: user.id }), user: publicUser(user) });
  });

  route("GET", "/api/auth/me", async (req, res) => {
    send(res, 200, { user: publicUser(requireUser(req)) });
  });

  route("POST", "/api/auth/forgot", async (req, res) => {
    const body = await readJson(req);
    const email = String(body.email || "").trim().toLowerCase();
    const user = q.userByEmail.get(email);
    if (user) {
      const token = crypto.randomBytes(32).toString("base64url");
      q.deleteResetsForUser.run(user.id);
      q.insertReset.run(sha256(token), user.id, Date.now() + 60 * 60 * 1000);
      const link = `${config.frontendUrl}/?reset=${token}`;
      try {
        await sendMail({
          to: user.email,
          subject: "Reset your Nadhari password",
          text: `Use this link to choose a new password (valid for 1 hour):\n${link}\n\nIf you didn't ask for this, ignore this email.`,
          html: `<p>Use this link to choose a new password (valid for 1 hour):</p><p><a href="${link}">${link}</a></p><p>If you didn't ask for this, ignore this email.</p>`,
        });
      } catch (err) {
        console.error("Failed to send reset email:", err.message);
      }
    }
    // Same answer whether or not the email exists.
    send(res, 200, { ok: true });
  });

  route("POST", "/api/auth/reset", async (req, res) => {
    const body = await readJson(req);
    const token = typeof body.token === "string" ? body.token : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (password.length < 6) throw new HttpError(400, "Your password needs at least 6 characters.");
    if (password.length > 200) throw new HttpError(400, "That password is too long.");
    const row = q.resetByHash.get(sha256(token));
    if (!row || row.expires_at < Date.now()) {
      throw new HttpError(400, "This reset link has expired. Please request a new one.");
    }
    q.setPassword.run(await hashPassword(password), row.user_id);
    q.deleteResetsForUser.run(row.user_id);
    const user = q.userById.get(row.user_id);
    send(res, 200, { token: signToken({ sub: user.id }), user: publicUser(user) });
  });

  // Listings
  route("GET", "/api/listings", async (req, res) => {
    send(res, 200, { listings: q.listings.all().map(listingOut) });
  });

  route("POST", "/api/listings", async (req, res) => {
    requireAdmin(req);
    const body = await readJson(req);
    const category = str(body.category, "Category", { max: 50 });
    if (!CATEGORIES.includes(category)) throw new HttpError(400, "Unknown category.");
    const price = Number(body.price);
    if (!Number.isFinite(price) || price < 0) throw new HttpError(400, "Enter a valid price.");

    let imagePath = null;
    if (body.image_url) {
      const m = String(body.image_url).match(/\/uploads\/([0-9a-f-]{36}\.jpg)$/);
      if (!m || !fs.existsSync(path.join(uploadsDir, m[1]))) {
        throw new HttpError(400, "Image not found. Please upload it again.");
      }
      imagePath = m[1];
    }

    const id = "NC-" + Date.now();
    q.insertListing.run(
      id,
      str(body.title, "Title", { max: 150 }),
      category,
      str(body.condition, "Condition", { max: 60 }),
      price,
      typeof body.location === "string" ? body.location.trim().slice(0, 120) : "",
      typeof body.description === "string" && body.description.trim()
        ? body.description.trim().slice(0, 4000)
        : "No additional details provided.",
      imagePath
    );
    send(res, 201, { listing: listingOut(q.listingById.get(id)) });
  });

  route("DELETE", "/api/listings/([^/]+)", async (req, res, [id]) => {
    requireAdmin(req);
    const row = q.listingById.get(id);
    if (!row) throw new HttpError(404, "Listing not found.");
    q.deleteListing.run(id);
    removeImageFile(row.image_path);
    send(res, 200, { ok: true });
  });

  // Image upload: raw JPEG bytes in the request body (the app compresses to JPEG first).
  route("POST", "/api/uploads", async (req, res) => {
    requireAdmin(req);
    const buf = await readBody(req, MAX_IMAGE_BYTES);
    const isJpeg = buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    if (!isJpeg) throw new HttpError(400, "Please upload a JPEG image.");
    const name = `${crypto.randomUUID()}.jpg`;
    await fs.promises.writeFile(path.join(uploadsDir, name), buf);
    send(res, 201, { url: imageUrl(name) });
  });

  route("DELETE", "/api/uploads/([0-9a-f-]{36}\\.jpg)", async (req, res, [file]) => {
    requireAdmin(req);
    const inUse = db.prepare("SELECT 1 FROM listings WHERE image_path = ?").get(file);
    if (!inUse) removeImageFile(file);
    send(res, 200, { ok: true });
  });

  // Orders
  route("GET", "/api/orders", async (req, res) => {
    const user = requireUser(req);
    const orders = q.ordersByUser.all(user.id).map((o) => ({
      id: o.id,
      user_id: o.user_id,
      items: JSON.parse(o.items),
      total: o.total,
      created_at: o.created_at,
    }));
    send(res, 200, { orders });
  });

  route("POST", "/api/orders", async (req, res) => {
    const user = requireUser(req);
    const body = await readJson(req);
    if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 100) {
      throw new HttpError(400, "Your cart is empty.");
    }
    // Prices come from the database, never from the browser.
    const items = [];
    for (const raw of body.items) {
      const listing = q.listingById.get(String(raw?.id));
      if (!listing) continue;
      const quantity = Math.max(1, Math.min(MAX_QTY, Math.floor(Number(raw.quantity)) || 1));
      items.push({
        id: listing.id,
        title: listing.title,
        category: listing.category,
        price: listing.price,
        image_url: imageUrl(listing.image_path),
        quantity,
      });
    }
    if (items.length === 0) throw new HttpError(400, "Those items are no longer available.");
    const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const info = q.insertOrder.run(user.id, JSON.stringify(items), total);
    send(res, 201, {
      order: { id: Number(info.lastInsertRowid), items, total },
    });
  });

  route("GET", "/api/health", async (req, res) => send(res, 200, { ok: true }));

  // ---------- static files ----------
  async function serveFile(res, file, { immutable = false } = {}) {
    const ext = path.extname(file).toLowerCase();
    const stat = await fs.promises.stat(file).catch(() => null);
    if (!stat?.isFile()) return send(res, 404, { error: "Not found." });
    const stream = fs.createReadStream(file);
    stream.on("error", () => res.destroy());
    res.writeHead(200, {
      "Content-Length": stat.size,
      "Content-Type": MIME[ext] || "application/octet-stream",
      "Cache-Control": immutable ? "public, max-age=31536000, immutable" : "no-cache",
      "X-Content-Type-Options": "nosniff",
    });
    stream.pipe(res);
  }

  async function serveFrontend(req, res, pathname) {
    if (!fs.existsSync(config.distDir)) return false;
    const safe = path
      .normalize(decodeURIComponent(pathname))
      .replace(/^(\.\.[/\\])+/, "");
    let file = path.join(config.distDir, safe);
    if (!file.startsWith(config.distDir)) return false;
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      file = path.join(config.distDir, "index.html"); // SPA fallback
    }
    await serveFile(res, file);
    return true;
  }

  // ---------- main handler ----------
  return http.createServer(async (req, res) => {
    const origin = req.headers.origin;
    if (origin && (config.corsOrigins.includes(origin) || config.corsOrigins.includes("*"))) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Vary", "Origin");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
    }
    res.setHeader("X-Content-Type-Options", "nosniff");

    if (req.method === "OPTIONS") {
      res.writeHead(204);
      return res.end();
    }

    try {
      const { pathname } = new URL(req.url, "http://localhost");

      if (req.method === "GET" && pathname.startsWith("/uploads/")) {
        const name = pathname.slice("/uploads/".length);
        if (!/^[0-9a-f-]{36}\.jpg$/.test(name)) return send(res, 404, { error: "Not found." });
        return await serveFile(res, path.join(uploadsDir, name), { immutable: true });
      }

      if (pathname.startsWith("/api/")) {
        if (pathname.startsWith("/api/auth/") && req.method === "POST") {
          if (!authLimiter(clientIp(req))) {
            throw new HttpError(429, "Too many attempts. Please wait a few minutes.");
          }
        }
        for (const r of routes) {
          if (r.method !== req.method) continue;
          const m = pathname.match(r.regex);
          if (m) return await r.handler(req, res, m.slice(1).map(decodeURIComponent));
        }
        throw new HttpError(404, "Not found.");
      }

      if (req.method === "GET" && (await serveFrontend(req, res, pathname))) return;
      throw new HttpError(404, "Not found.");
    } catch (err) {
      if (err instanceof HttpError) {
        return send(res, err.status, { error: err.message });
      }
      console.error(err);
      if (!res.headersSent) send(res, 500, { error: "Something went wrong on our side." });
      else res.destroy();
    }
  });
}
