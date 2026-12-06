"""Tests for the pieces that don't need FastAPI. Run from the backend folder:  python -m unittest"""
import os
import sqlite3
import sys
import tempfile
import time
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

_tmp = tempfile.mkdtemp(prefix="nadhari-")
os.environ["DATA_DIR"] = _tmp
os.environ["JWT_SECRET"] = "test-secret-that-is-long-enough-for-hs256-1234567890"

import config  # noqa: E402
import db as database  # noqa: E402
import security  # noqa: E402


class PasswordTests(unittest.TestCase):
    def test_roundtrip_and_wrong_password(self):
        stored = security.hash_password("secret1")
        self.assertTrue(stored.startswith("scrypt$"))
        self.assertTrue(security.verify_password("secret1", stored))
        self.assertFalse(security.verify_password("secret2", stored))

    def test_salted_so_hashes_differ(self):
        self.assertNotEqual(security.hash_password("same"), security.hash_password("same"))

    def test_garbage_hash_is_rejected_not_crashing(self):
        for bad in ["", "scrypt$00$00", "nope", "scrypt$zz$zz", "a$b"]:
            self.assertFalse(security.verify_password("x", bad))

    def test_dummy_hash_never_matches(self):
        self.assertFalse(security.verify_password("anything", security.DUMMY_HASH))


class TokenTests(unittest.TestCase):
    def test_valid_token(self):
        self.assertEqual(security.verify_token(security.sign_token("user-1")), "user-1")

    def test_tampered_and_empty(self):
        token = security.sign_token("user-1")
        self.assertIsNone(security.verify_token(token + "x"))
        self.assertIsNone(security.verify_token(""))
        self.assertIsNone(security.verify_token("a.b.c"))

    def test_expired(self):
        self.assertIsNone(security.verify_token(security.sign_token("user-1", ttl_seconds=-5)))

    def test_signed_with_other_secret_is_rejected(self):
        import jwt

        forged = jwt.encode({"sub": "admin", "exp": int(time.time()) + 100}, "other-secret-xxxxxxxxxxxxxxxxxxxxxxxxxxxx", algorithm="HS256")
        self.assertIsNone(security.verify_token(forged))

    def test_alg_none_is_rejected(self):
        import jwt

        unsigned = jwt.encode({"sub": "admin", "exp": int(time.time()) + 100}, None, algorithm="none")
        self.assertIsNone(security.verify_token(unsigned))


class RateLimiterTests(unittest.TestCase):
    def test_blocks_after_max_and_is_per_key(self):
        limiter = security.RateLimiter(window_seconds=60, max_hits=3)
        self.assertEqual([limiter.allow("a") for _ in range(5)], [True, True, True, False, False])
        self.assertTrue(limiter.allow("b"))

    def test_window_resets(self):
        limiter = security.RateLimiter(window_seconds=0.05, max_hits=1)
        self.assertTrue(limiter.allow("a"))
        self.assertFalse(limiter.allow("a"))
        time.sleep(0.08)
        self.assertTrue(limiter.allow("a"))


class DatabaseTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        database.init_db()

    def test_tables_and_folders_created(self):
        self.assertTrue(config.UPLOADS_DIR.is_dir())
        with database.db() as conn:
            names = {r["name"] for r in conn.execute("SELECT name FROM sqlite_master WHERE type='table'")}
        self.assertTrue({"users", "listings", "orders", "reset_tokens"} <= names)

    def test_init_is_repeatable(self):
        database.init_db()
        database.init_db()

    def test_unique_email_and_rollback_on_error(self):
        with database.db() as conn:
            conn.execute("INSERT INTO users (id,email,password_hash) VALUES ('u1','a@b.co','x')")
        with self.assertRaises(sqlite3.IntegrityError):
            with database.db() as conn:
                conn.execute("INSERT INTO users (id,email,password_hash) VALUES ('u2','a@b.co','x')")
        with database.db() as conn:
            count = conn.execute("SELECT COUNT(*) c FROM users WHERE email='a@b.co'").fetchone()["c"]
        self.assertEqual(count, 1)

    def test_defaults_and_cascade_delete(self):
        with database.db() as conn:
            conn.execute("INSERT INTO users (id,email,password_hash) VALUES ('u3','c@d.co','x')")
            conn.execute("INSERT INTO orders (user_id,items,total) VALUES ('u3','[]',10)")
            user = conn.execute("SELECT * FROM users WHERE id='u3'").fetchone()
            self.assertEqual(user["role"], "customer")
            self.assertTrue(user["created_at"].endswith("Z"))
            conn.execute("DELETE FROM users WHERE id='u3'")
            left = conn.execute("SELECT COUNT(*) c FROM orders WHERE user_id='u3'").fetchone()["c"]
        self.assertEqual(left, 0)

    def test_order_by_returns_newest_first(self):
        with database.db() as conn:
            conn.execute("INSERT INTO listings (id,title,category,condition,posted_at) VALUES ('old','t','Devices','New','2020-01-01T00:00:00.000Z')")
            conn.execute("INSERT INTO listings (id,title,category,condition,posted_at) VALUES ('new','t','Devices','New','2026-01-01T00:00:00.000Z')")
            ids = [r["id"] for r in conn.execute("SELECT id FROM listings ORDER BY posted_at DESC")]
        self.assertEqual(ids[:2], ["new", "old"])


class ConfigTests(unittest.TestCase):
    def test_env_file_loader(self):
        path = Path(_tmp) / "test.env"
        path.write_text('# comment\nFOO_TEST=bar\nQUOTED="hello world"\nEMPTY=\nJWT_SECRET=should-not-override\n')
        config._load_env_file(path)
        self.assertEqual(os.environ["FOO_TEST"], "bar")
        self.assertEqual(os.environ["QUOTED"], "hello world")
        self.assertEqual(os.environ["EMPTY"], "")
        self.assertTrue(os.environ["JWT_SECRET"].startswith("test-secret"))  # real env wins

    def test_trailing_slashes_removed(self):
        self.assertEqual(config._clean_url("https://x.com/ "), "https://x.com")


if __name__ == "__main__":
    unittest.main()
