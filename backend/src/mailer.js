import { config } from "./config.js";

// Sends via Resend's HTTP API if RESEND_API_KEY is set; otherwise prints the
// email to the console so the flow still works in development.
export async function sendMail({ to, subject, html, text }) {
  if (!config.resendApiKey) {
    console.log(`\n[mail:dev] To: ${to}\n[mail:dev] Subject: ${subject}\n${text}\n`);
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: config.mailFrom, to, subject, html, text }),
  });
  if (!res.ok) {
    throw new Error(`Email provider error ${res.status}: ${await res.text()}`);
  }
}
