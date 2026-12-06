import hashlib
import hmac
import os
import threading
import time
from typing import Optional

import jwt

import config

# ---- passwords (scrypt, salted) ----
_N, _R, _P = 2**14, 8, 1


def hash_password(password: str) -> str:
    salt = os.urandom(16)
    key = hashlib.scrypt(password.encode(), salt=salt, n=_N, r=_R, p=_P, dklen=64)
    return f"scrypt${salt.hex()}${key.hex()}"


def verify_password(password: str, stored: str) -> bool:
    try:
        scheme, salt_hex, key_hex = stored.split("$")
        if scheme != "scrypt":
            return False
        expected = bytes.fromhex(key_hex)
        actual = hashlib.scrypt(
            password.encode(), salt=bytes.fromhex(salt_hex), n=_N, r=_R, p=_P, dklen=len(expected)
        )
        return hmac.compare_digest(actual, expected)
    except (ValueError, TypeError):
        return False


# Used so a login for an unknown email takes as long as one for a real email.
DUMMY_HASH = hash_password("not-a-real-password")


# ---- tokens (JWT, HS256) ----
def sign_token(user_id: str, ttl_seconds: int = 60 * 60 * 24 * 7) -> str:
    payload = {"sub": user_id, "exp": int(time.time()) + ttl_seconds}
    return jwt.encode(payload, config.JWT_SECRET, algorithm="HS256")


def verify_token(token: str) -> Optional[str]:
    """Returns the user id, or None if the token is missing, forged or expired."""
    if not token:
        return None
    try:
        payload = jwt.decode(token, config.JWT_SECRET, algorithms=["HS256"])
    except jwt.PyJWTError:
        return None
    sub = payload.get("sub")
    return sub if isinstance(sub, str) else None


def sha256(value: str) -> str:
    return hashlib.sha256(value.encode()).hexdigest()


# ---- tiny in-memory rate limiter ----
class RateLimiter:
    def __init__(self, window_seconds: int, max_hits: int):
        self.window = window_seconds
        self.max = max_hits
        self.hits: dict = {}
        self.lock = threading.Lock()

    def allow(self, key: str) -> bool:
        now = time.time()
        with self.lock:
            entry = self.hits.get(key)
            if not entry or entry[1] < now:
                self.hits[key] = [1, now + self.window]
                return True
            entry[0] += 1
            if len(self.hits) > 5000:
                self.hits = {k: v for k, v in self.hits.items() if v[1] >= now}
            return entry[0] <= self.max
