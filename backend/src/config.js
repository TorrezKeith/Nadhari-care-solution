import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const env = process.env;

export const config = {
  port: Number(env.PORT) || 4000,
  jwtSecret: env.JWT_SECRET || "dev-only-insecure-secret",
  adminEmail: (env.ADMIN_EMAIL || "nadharicare@gmail.com").trim().toLowerCase(),
  adminPassword: env.ADMIN_PASSWORD || "nadhari@123",
  frontendUrl: (env.FRONTEND_URL || "http://localhost:5173").replace(/\/$/, ""),
  corsOrigins: [
    env.FRONTEND_URL || "http://localhost:5173",
    ...(env.CORS_ORIGINS || "").split(","),
  ]
    .map((s) => s.trim().replace(/\/$/, ""))
    .filter(Boolean),
  publicUrl: (env.PUBLIC_URL || "").replace(/\/$/, ""),
  resendApiKey: env.RESEND_API_KEY || "",
  mailFrom: env.MAIL_FROM || "Nadhari Care <onboarding@resend.dev>",
  trustProxy: env.TRUST_PROXY === "1",
  dataDir: path.resolve(env.DATA_DIR || path.join(here, "..", "data")),
  distDir: path.resolve(here, "..", "..", "dist"),
  isProd: env.NODE_ENV === "production",
};

if (config.isProd && config.jwtSecret === "dev-only-insecure-secret") {
  throw new Error("Set JWT_SECRET before running in production.");
}
