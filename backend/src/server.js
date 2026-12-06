import { config } from "./config.js";
import { openDb } from "./db.js";
import { createApp } from "./app.js";
import { hashPassword } from "./security.js";
import crypto from "node:crypto";

const db = openDb();

// Create or refresh the admin account from environment variables.
async function seedAdmin() {
  if (!config.adminPassword) {
    const existing = db.prepare("SELECT 1 FROM users WHERE email = ?").get(config.adminEmail);
    if (!existing) {
      console.warn(
        "⚠  No admin account yet. Set ADMIN_PASSWORD in backend/.env and restart to create one."
      );
    }
    return;
  }
  const hash = await hashPassword(config.adminPassword);
  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(config.adminEmail);
  if (existing) {
    db.prepare("UPDATE users SET password_hash = ?, role = 'admin' WHERE id = ?").run(hash, existing.id);
  } else {
    db.prepare(
      "INSERT INTO users (id, email, password_hash, role) VALUES (?, ?, ?, 'admin')"
    ).run(crypto.randomUUID(), config.adminEmail, hash);
  }
  console.log(`Admin account ready: ${config.adminEmail}`);
}

await seedAdmin();

createApp(db).listen(config.port, () => {
  console.log(`Nadhari API listening on http://localhost:${config.port}`);
});
