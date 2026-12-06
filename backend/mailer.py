import json
import urllib.request

import config


def send_mail(to: str, subject: str, text: str, html: str) -> None:
    """Sends through Resend's HTTP API if RESEND_API_KEY is set; otherwise prints the
    email to the console so the flow still works in development."""
    if not config.RESEND_API_KEY:
        print(f"\n[mail:dev] To: {to}\n[mail:dev] Subject: {subject}\n{text}\n", flush=True)
        return

    request = urllib.request.Request(
        "https://api.resend.com/emails",
        data=json.dumps(
            {"from": config.MAIL_FROM, "to": to, "subject": subject, "text": text, "html": html}
        ).encode(),
        headers={
            "Authorization": f"Bearer {config.RESEND_API_KEY}",
            "Content-Type": "application/json",
            "User-Agent": "nadhari-backend/1.0",
        },
        method="POST",
    )
    with urllib.request.urlopen(request, timeout=15) as response:
        response.read()
