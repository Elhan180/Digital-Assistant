import hashlib
import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent.parent.parent / "kyzmat.db"

def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    with get_connection() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                full_name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                phone TEXT DEFAULT ''
            )
        """)
        conn.commit()

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()

def create_user(full_name: str, email: str, password: str) -> dict | None:
    try:
        with get_connection() as conn:
            conn.execute(
                "INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)",
                (full_name.strip(), email.strip().lower(), hash_password(password)),
            )
            conn.commit()
        return {"full_name": full_name.strip(), "email": email.strip().lower(), "phone": ""}
    except sqlite3.IntegrityError:
        return None

def authenticate_user(email: str, password: str) -> dict | None:
    with get_connection() as conn:
        row = conn.execute(
            "SELECT full_name, email, password_hash, phone FROM users WHERE email = ?",
            (email.strip().lower(),),
        ).fetchone()
    if not row or row["password_hash"] != hash_password(password):
        return None
    return {"full_name": row["full_name"], "email": row["email"], "phone": row["phone"] or ""}
