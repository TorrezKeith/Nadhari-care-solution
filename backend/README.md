# Nadhari backend (FastAPI)

REST API for the Nadhari shop: accounts, listings, photo uploads and orders. SQLite database, JWT login.

## Run locally

```bash
cd backend
python -m venv venv
# Windows:      venv\Scripts\activate
# Mac/Linux/WSL: source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env      # then edit JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
python run.py
```

API docs (automatic): http://localhost:4000/docs

## Deploy (Render / Railway)

- Root directory: `backend`
- Build command: `pip install -r requirements.txt`
- Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
- Environment: `PYTHON_VERSION=3.12.3`, `APP_ENV=production`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`,
  `FRONTEND_URL`, `PUBLIC_URL`, `TRUST_PROXY=1`, `DATA_DIR=/data`
- Attach a persistent disk mounted at `/data`, otherwise the database and photos are lost on every restart.

## Tests

```bash
python -m unittest discover -s tests
```
