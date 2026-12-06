import os
from pathlib import Path

BASE = Path(__file__).resolve().parent


def _load_env_file(path: Path) -> None:
    """Tiny .env reader so no extra package is needed. Real environment variables win."""
    if not path.exists():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key, value = key.strip(), value.strip()
        if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
            value = value[1:-1]
        os.environ.setdefault(key, value)


_load_env_file(BASE / ".env")

_env = os.environ.get


def _clean_url(value: str) -> str:
    return value.strip().rstrip("/")


PORT = int(_env("PORT") or 4000)
IS_PROD = (_env("APP_ENV") or "").lower() == "production"

_DEV_SECRET = "dev-only-insecure-secret-change-me-0123456789"
JWT_SECRET = _env("JWT_SECRET") or _DEV_SECRET
if IS_PROD and JWT_SECRET == _DEV_SECRET:
    raise RuntimeError("Set JWT_SECRET before running in production.")

ADMIN_EMAIL = (_env("ADMIN_EMAIL") or "nadharicare@gmail.com").strip().lower()
ADMIN_PASSWORD = _env("ADMIN_PASSWORD") or ""

FRONTEND_URL = _clean_url(_env("FRONTEND_URL") or "http://localhost:5173")
CORS_ORIGINS = [
    _clean_url(o)
    for o in [FRONTEND_URL, *(_env("CORS_ORIGINS") or "").split(",")]
    if o.strip()
]
PUBLIC_URL = _clean_url(_env("PUBLIC_URL") or "")

RESEND_API_KEY = _env("RESEND_API_KEY") or ""
MAIL_FROM = _env("MAIL_FROM") or "Nadhari Care <onboarding@resend.dev>"
TRUST_PROXY = _env("TRUST_PROXY") == "1"

DATA_DIR = Path(_env("DATA_DIR") or (BASE / "data")).resolve()
UPLOADS_DIR = DATA_DIR / "uploads"
DB_PATH = DATA_DIR / "nadhari.db"
DIST_DIR = (BASE.parent / "dist").resolve()
