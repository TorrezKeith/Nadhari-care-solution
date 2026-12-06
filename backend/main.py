"""Nadhari Care Solutions API (FastAPI).

Same endpoints and JSON shapes the React app already uses, so the frontend needs no changes.
Errors are always returned as {"error": "message"}.
"""
import asyncio
import json
import re
import secrets
import sqlite3
import time
import uuid
from contextlib import asynccontextmanager

from fastapi import Body, Depends, FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

import config
from db import db, init_db
from mailer import send_mail
from security import (
    DUMMY_HASH,
    RateLimiter,
    hash_password,
    sha256,
    sign_token,
    verify_password,
    verify_token,
)

CATEGORIES = ["Devices", "Consumables", "Furniture", "Lab Equipment"]
MAX_QTY = 99
MAX_JSON_BYTES = 200 * 1024
MAX_IMAGE_BYTES = 5 * 1024 * 1024
EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
IMAGE_FILE_RE = re.compile(r"^[0-9a-f-]{36}\.jpg$")
IMAGE_URL_RE = re.compile(r"/uploads/([0-9a-f-]{36}\.jpg)$")


# ---------------------------------------------------------------- startup
def seed_admin() -> None:
    """Create or refresh the admin account from ADMIN_EMAIL / ADMIN_PASSWORD."""
    with db() as conn:
        existing = conn.execute(
            "SELECT id FROM users WHERE email = ?", (config.ADMIN_EMAIL,)
        ).fetchone()
        if not config.ADMIN_PASSWORD:
            if not existing:
                print(
                    "WARNING: No admin account yet. Set ADMIN_PASSWORD in backend/.env "
                    "and restart to create one.",
                    flush=True,
                )
            return
        password_hash = hash_password(config.ADMIN_PASSWORD)
        if existing:
            conn.execute(
                "UPDATE users SET password_hash = ?, role = 'admin' WHERE id = ?",
                (password_hash, existing["id"]),
            )
        else:
            conn.execute(
                "INSERT INTO users (id, email, password_hash, role) VALUES (?, ?, ?, 'admin')",
                (str(uuid.uuid4()), config.ADMIN_EMAIL, password_hash),
            )
    print(f"Admin account ready: {config.ADMIN_EMAIL}", flush=True)


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    seed_admin()
    yield


app = FastAPI(title="Nadhari Care Solutions API", lifespan=lifespan)


# ---------------------------------------------------------------- errors -> {"error": ...}
@app.exception_handler(StarletteHTTPException)
async def http_error(_: Request, exc: StarletteHTTPException):
    return JSONResponse({"error": str(exc.detail)}, status_code=exc.status_code, headers=exc.headers)


@app.exception_handler(RequestValidationError)
async def validation_error(_: Request, __: RequestValidationError):
    return JSONResponse({"error": "Invalid request."}, status_code=400)


@app.exception_handler(Exception)
async def unexpected_error(_: Request, exc: Exception):
    print(f"Unhandled error: {exc!r}", flush=True)
    return JSONResponse({"error": "Something went wrong on our side."}, status_code=500)


# ---------------------------------------------------------------- middleware
@app.middleware("http")
async def basics(request: Request, call_next):
    path = request.url.path
    if path.startswith("/api/") and path != "/api/uploads":
        length = request.headers.get("content-length", "")
        if length.isdigit() and int(length) > MAX_JSON_BYTES:
            return JSONResponse({"error": "Request body is too large."}, status_code=413)
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    return response


# Added last so it wraps everything (even error responses get CORS headers).
app.add_middleware(
    CORSMiddleware,
    allow_origins=config.CORS_ORIGINS,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)


# ---------------------------------------------------------------- helpers
def public_user(row) -> dict:
    return {"id": row["id"], "email": row["email"], "role": row["role"]}


def image_url(image_path):
    return f"{config.PUBLIC_URL}/uploads/{image_path}" if image_path else None


def listing_out(row) -> dict:
    return {
        "id": row["id"],
        "title": row["title"],
        "category": row["category"],
        "condition": row["condition"],
        "price": row["price"],
        "location": row["location"],
        "description": row["description"],
        "image_url": image_url(row["image_path"]),
        "posted_at": row["posted_at"],
    }


def clean_str(value, name: str, max_len: int = 500) -> str:
    text = value.strip() if isinstance(value, str) else ""
    if not text:
        raise HTTPException(400, f"{name} is required.")
    if len(text) > max_len:
        raise HTTPException(400, f"{name} is too long.")
    return text


def client_ip(request: Request) -> str:
    if config.TRUST_PROXY:
        forwarded = request.headers.get("x-forwarded-for", "").split(",")[0].strip()
        if forwarded:
            return forwarded
    return request.client.host if request.client else "unknown"


def remove_image_file(name) -> None:
    if name and IMAGE_FILE_RE.match(name):
        try:
            (config.UPLOADS_DIR / name).unlink()
        except FileNotFoundError:
            pass


auth_limiter = RateLimiter(window_seconds=15 * 60, max_hits=30)


def auth_rate_limit(request: Request) -> None:
    if not auth_limiter.allow(client_ip(request)):
        raise HTTPException(429, "Too many attempts. Please wait a few minutes.")


def current_user(request: Request):
    header = request.headers.get("authorization", "")
    token = header[7:] if header.startswith("Bearer ") else ""
    user_id = verify_token(token)
    if not user_id:
        return None
    with db() as conn:
        return conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()


def require_user(request: Request):
    user = current_user(request)
    if not user:
        raise HTTPException(401, "Please log in.")
    return user


def require_admin(user=Depends(require_user)):
    if user["role"] != "admin":
        raise HTTPException(403, "Admin access required.")
    return user


def check_password_rules(password) -> str:
    password = password if isinstance(password, str) else ""
    if len(password) < 6:
        raise HTTPException(400, "Your password needs at least 6 characters.")
    if len(password) > 200:
        raise HTTPException(400, "That password is too long.")
    return password


# ---------------------------------------------------------------- auth
@app.post("/api/auth/signup", status_code=201)
def signup(body: dict = Body(...), _=Depends(auth_rate_limit)):
    email = clean_str(body.get("email"), "Email", 254).lower()
    password = check_password_rules(body.get("password"))
    if not EMAIL_RE.match(email):
        raise HTTPException(400, "Enter a valid email address.")
    if email == config.ADMIN_EMAIL:
        raise HTTPException(409, "An account with this email already exists.")

    user_id = str(uuid.uuid4())
    try:
        with db() as conn:
            conn.execute(
                "INSERT INTO users (id, email, password_hash, role) VALUES (?, ?, ?, 'customer')",
                (user_id, email, hash_password(password)),
            )
    except sqlite3.IntegrityError:
        raise HTTPException(409, "An account with this email already exists.")
    return {
        "token": sign_token(user_id),
        "user": {"id": user_id, "email": email, "role": "customer"},
    }


@app.post("/api/auth/login")
def login(body: dict = Body(...), _=Depends(auth_rate_limit)):
    email = str(body.get("email") or "").strip().lower()
    password = body.get("password") if isinstance(body.get("password"), str) else ""
    with db() as conn:
        user = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
    # Always do one hash comparison so timing doesn't reveal which emails exist.
    ok = verify_password(password, user["password_hash"] if user else DUMMY_HASH)
    if not user or not ok:
        raise HTTPException(401, "Incorrect email or password.")
    return {"token": sign_token(user["id"]), "user": public_user(user)}


@app.get("/api/auth/me")
def me(user=Depends(require_user)):
    return {"user": public_user(user)}


@app.post("/api/auth/forgot")
def forgot(body: dict = Body(...), _=Depends(auth_rate_limit)):
    email = str(body.get("email") or "").strip().lower()
    with db() as conn:
        user = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
        if user:
            token = secrets.token_urlsafe(32)
            conn.execute("DELETE FROM reset_tokens WHERE user_id = ?", (user["id"],))
            conn.execute(
                "INSERT INTO reset_tokens (token_hash, user_id, expires_at) VALUES (?, ?, ?)",
                (sha256(token), user["id"], int(time.time() * 1000) + 60 * 60 * 1000),
            )
    if user:
        link = f"{config.FRONTEND_URL}/?reset={token}"
        try:
            send_mail(
                to=user["email"],
                subject="Reset your Nadhari password",
                text=(
                    f"Use this link to choose a new password (valid for 1 hour):\n{link}\n\n"
                    "If you didn't ask for this, ignore this email."
                ),
                html=(
                    "<p>Use this link to choose a new password (valid for 1 hour):</p>"
                    f'<p><a href="{link}">{link}</a></p>'
                    "<p>If you didn't ask for this, ignore this email.</p>"
                ),
            )
        except Exception as err:  # never reveal whether the email exists
            print(f"Failed to send reset email: {err}", flush=True)
    return {"ok": True}  # same answer whether or not the email exists


@app.post("/api/auth/reset")
def reset(body: dict = Body(...), _=Depends(auth_rate_limit)):
    token = body.get("token") if isinstance(body.get("token"), str) else ""
    password = check_password_rules(body.get("password"))
    with db() as conn:
        row = conn.execute(
            "SELECT * FROM reset_tokens WHERE token_hash = ?", (sha256(token),)
        ).fetchone()
        if not row or row["expires_at"] < int(time.time() * 1000):
            raise HTTPException(400, "This reset link has expired. Please request a new one.")
        conn.execute(
            "UPDATE users SET password_hash = ? WHERE id = ?",
            (hash_password(password), row["user_id"]),
        )
        conn.execute("DELETE FROM reset_tokens WHERE user_id = ?", (row["user_id"],))
        user = conn.execute("SELECT * FROM users WHERE id = ?", (row["user_id"],)).fetchone()
    return {"token": sign_token(user["id"]), "user": public_user(user)}


# ---------------------------------------------------------------- listings
@app.get("/api/listings")
def list_listings():
    with db() as conn:
        rows = conn.execute("SELECT * FROM listings ORDER BY posted_at DESC").fetchall()
    return {"listings": [listing_out(r) for r in rows]}


@app.post("/api/listings", status_code=201)
def create_listing(body: dict = Body(...), _=Depends(require_admin)):
    title = clean_str(body.get("title"), "Title", 150)
    category = clean_str(body.get("category"), "Category", 50)
    if category not in CATEGORIES:
        raise HTTPException(400, "Unknown category.")
    condition = clean_str(body.get("condition"), "Condition", 60)
    try:
        price = float(body.get("price"))
    except (TypeError, ValueError):
        price = -1.0
    if not (price >= 0) or price == float("inf"):
        raise HTTPException(400, "Enter a valid price.")

    image_path = None
    if body.get("image_url"):
        match = IMAGE_URL_RE.search(str(body["image_url"]))
        if not match or not (config.UPLOADS_DIR / match.group(1)).exists():
            raise HTTPException(400, "Image not found. Please upload it again.")
        image_path = match.group(1)

    location = body.get("location")
    location = location.strip()[:120] if isinstance(location, str) else ""
    description = body.get("description")
    description = (
        description.strip()[:4000]
        if isinstance(description, str) and description.strip()
        else "No additional details provided."
    )

    listing_id = f"NC-{int(time.time() * 1000)}"
    with db() as conn:
        conn.execute(
            """INSERT INTO listings
               (id, title, category, condition, price, location, description, image_path)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
            (listing_id, title, category, condition, price, location, description, image_path),
        )
        row = conn.execute("SELECT * FROM listings WHERE id = ?", (listing_id,)).fetchone()
    return {"listing": listing_out(row)}


@app.delete("/api/listings/{listing_id}")
def delete_listing(listing_id: str, _=Depends(require_admin)):
    with db() as conn:
        row = conn.execute("SELECT * FROM listings WHERE id = ?", (listing_id,)).fetchone()
        if not row:
            raise HTTPException(404, "Listing not found.")
        conn.execute("DELETE FROM listings WHERE id = ?", (listing_id,))
    remove_image_file(row["image_path"])
    return {"ok": True}


# ---------------------------------------------------------------- images
@app.post("/api/uploads", status_code=201)
async def upload_image(request: Request, _=Depends(require_admin)):
    """The app compresses photos to JPEG in the browser and sends the raw bytes as the body."""
    length = request.headers.get("content-length", "")
    if length.isdigit() and int(length) > MAX_IMAGE_BYTES:
        raise HTTPException(413, "Request body is too large.")
    chunks, size = [], 0
    async for chunk in request.stream():
        size += len(chunk)
        if size > MAX_IMAGE_BYTES:
            raise HTTPException(413, "Request body is too large.")
        chunks.append(chunk)
    data = b"".join(chunks)
    if len(data) < 4 or data[:3] != b"\xff\xd8\xff":
        raise HTTPException(400, "Please upload a JPEG image.")
    name = f"{uuid.uuid4()}.jpg"
    await asyncio.to_thread((config.UPLOADS_DIR / name).write_bytes, data)
    return {"url": image_url(name)}


@app.delete("/api/uploads/{filename}")
def delete_upload(filename: str, _=Depends(require_admin)):
    if not IMAGE_FILE_RE.match(filename):
        raise HTTPException(404, "Not found.")
    with db() as conn:
        in_use = conn.execute(
            "SELECT 1 FROM listings WHERE image_path = ?", (filename,)
        ).fetchone()
    if not in_use:
        remove_image_file(filename)
    return {"ok": True}


@app.get("/uploads/{filename}")
def get_upload(filename: str):
    path = config.UPLOADS_DIR / filename
    if not IMAGE_FILE_RE.match(filename) or not path.is_file():
        raise HTTPException(404, "Not found.")
    return FileResponse(
        path,
        media_type="image/jpeg",
        headers={"Cache-Control": "public, max-age=31536000, immutable"},
    )


# ---------------------------------------------------------------- orders
@app.get("/api/orders")
def my_orders(user=Depends(require_user)):
    with db() as conn:
        rows = conn.execute(
            "SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC, id DESC",
            (user["id"],),
        ).fetchall()
    return {
        "orders": [
            {
                "id": r["id"],
                "user_id": r["user_id"],
                "items": json.loads(r["items"]),
                "total": r["total"],
                "created_at": r["created_at"],
            }
            for r in rows
        ]
    }


@app.post("/api/orders", status_code=201)
def place_order(body: dict = Body(...), user=Depends(require_user)):
    raw_items = body.get("items")
    if not isinstance(raw_items, list) or not raw_items or len(raw_items) > 100:
        raise HTTPException(400, "Your cart is empty.")

    # Prices come from the database, never from the browser.
    items = []
    with db() as conn:
        for raw in raw_items:
            if not isinstance(raw, dict):
                continue
            listing = conn.execute(
                "SELECT * FROM listings WHERE id = ?", (str(raw.get("id")),)
            ).fetchone()
            if not listing:
                continue
            try:
                quantity = int(float(raw.get("quantity")))
            except (TypeError, ValueError):
                quantity = 1
            quantity = max(1, min(MAX_QTY, quantity))
            items.append(
                {
                    "id": listing["id"],
                    "title": listing["title"],
                    "category": listing["category"],
                    "price": listing["price"],
                    "image_url": image_url(listing["image_path"]),
                    "quantity": quantity,
                }
            )
        if not items:
            raise HTTPException(400, "Those items are no longer available.")
        total = sum(i["price"] * i["quantity"] for i in items)
        cursor = conn.execute(
            "INSERT INTO orders (user_id, items, total) VALUES (?, ?, ?)",
            (user["id"], json.dumps(items), total),
        )
        order_id = cursor.lastrowid
    return {"order": {"id": order_id, "items": items, "total": total}}


@app.get("/api/health")
def health():
    return {"ok": True}


# ---------------------------------------------------------------- built frontend (optional)
# If you run `npm run build` in the project root, this server also serves the website,
# so one deployment can host everything. Must stay the LAST route.
@app.get("/{full_path:path}")
def frontend(full_path: str):
    if full_path == "api" or full_path.startswith("api/") or not config.DIST_DIR.exists():
        raise HTTPException(404, "Not found.")
    candidate = (config.DIST_DIR / full_path).resolve()
    if candidate.is_file() and config.DIST_DIR in candidate.parents:
        return FileResponse(candidate)
    return FileResponse(config.DIST_DIR / "index.html")  # single-page-app fallback
