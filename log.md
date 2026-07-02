# Changelog

All notable changes to the MathFlow project are logged here.

## 2026-07-02

### Backend language switch: Node → Python
- User requested the backend be rewritten in Python instead of Node.js
- Archived the working Node/Express + Prisma backend to `backend-node-archive/` (git history preserved via `git mv`, kept as reference/fallback rather than deleted)
- Rebuilt `backend/` from scratch in FastAPI + SQLAlchemy + Alembic, contract-identical to the Node version (see details below) — the existing React frontend required zero changes
- Updated local-dev and Render deployment instructions in this file for the Python stack

## 2026-07-01

### Setup
- Initialized git repository, committed PRD.md
- Created log.md

### Backend (`backend/`) — Python (FastAPI + SQLAlchemy + Alembic + PostgreSQL)
- Rebuilt from Node/Express to Python at the user's request (2026-07-02). The original Node/Express + Prisma backend is preserved at `backend-node-archive/` (not deleted, kept as reference/fallback).
- Full REST API per PRD Section 6, contract-identical to the archived Node version: auth (signup/login/logout), topics, pretests, games, quizzes, progress + graph-data endpoints
- SQLAlchemy models ported 1:1 from the Prisma schema (same table/column names, UUID PKs, FKs, indexes, constraints)
- JWT auth via PyJWT (`Authorization: Bearer <token>`), bcrypt password hashing (10 rounds), Pydantic request validation, centralized error handlers
- Error response shape unchanged: `{ "error": { "message": "...", "details": [...] } }` (details on 400s only)
- `seed.py` — direct port of `prisma/seed.js`: 4 topics, 20 pretest questions, 20 quiz questions, 64 hobby-templated games
- Alembic migration (`alembic/versions/0001_initial_schema.py`) mirrors the original Prisma migration SQL
- Verified: `py_compile` on all files, full app import, live `uvicorn` boot + curl tests against `/health`, validation errors, and 401s all passed. Not yet run against a live Postgres instance.
- Minor deviations from Node version (non-breaking): both `/api/topics` and `/api/topics/` are registered (FastAPI is stricter about trailing slashes than Express); malformed non-UUID path params 500 rather than 404 (matches prior Prisma behavior, intentionally not "fixed")

### Frontend (`frontend/`) — React + Vite + Tailwind + Recharts
- All 9 pages per PRD Section 9: Landing, Signup, Login, Dashboard, Pretest, Game (Equation Solver + Real-World Challenge), Quiz, Progress
- React Router v6 with protected routes gated by AuthContext (JWT in localStorage, axios interceptor attaches `Authorization: Bearer <token>`, 401 → redirect to login)
- Progress page uses Recharts multi-line chart (one line per topic) with hover tooltips
- `npm install` (427 packages), `npm run build` succeeds (900 modules, no errors), `npm run lint` passes with 0 errors/warnings
- API base URL via `VITE_API_URL` env var, defaults to `http://localhost:3000` — matches backend default port

### Verified
- Frontend/backend API contract alignment confirmed: auth header format, base URL, `.env.example` values on both sides match

### Not done in this session (needs user action)
- No live PostgreSQL database connected/migrated
- No deployment — Vercel/Railway/Neon accounts belong to the user; see deployment steps below
- End-to-end manual QA against a running backend+DB (PRD Section 14 checklist) not yet performed

---

## Running locally

**Backend (Python):**
```bash
cd backend
cp .env.example .env   # fill in a real DATABASE_URL and JWT_SECRET
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
alembic upgrade head
python seed.py
uvicorn app.main:app --reload --port 3000   # http://localhost:3000
```

**Frontend:**
```bash
cd frontend
cp .env.example .env    # VITE_API_URL=http://localhost:3000
npm install
npm run dev              # http://localhost:5173
```

## Deploying to Render

Render hosts the Postgres DB, the backend (Web Service), and the frontend (Static Site) all in one place. Push this repo to GitHub first — Render deploys from a connected repo, not `git push` directly.

```bash
git remote add origin <your-github-repo-url>
git push -u origin main
```

**1. Database — Render Postgres**
1. Render dashboard → New → PostgreSQL
2. Name: `mathflow-db`, choose a region close to you, free/starter plan
3. Once created, copy the **Internal Database URL** (for the backend service, same-region traffic) — you'll paste it as `DATABASE_URL`

**2. Backend — Render Web Service**
1. New → Web Service → connect the GitHub repo
2. Root directory: `backend`
3. Runtime: Python 3
4. Build command:
   ```
   pip install -r requirements.txt && alembic upgrade head
   ```
5. Start command:
   ```
   uvicorn app.main:app --host 0.0.0.0 --port $PORT
   ```
6. Environment variables:
   - `DATABASE_URL` = the Internal Database URL from step 1
   - `JWT_SECRET` = generate a random 32+ char string
   - `JWT_EXPIRE_DAYS` = `7`
   - `APP_ENV` = `production`
   - `CORS_ORIGIN` = the frontend URL from step 3 (fill in after it exists, then redeploy)
   - Render sets `PORT` automatically — the app already reads it via `$PORT` in the start command, no action needed
7. After first deploy succeeds, open the Shell tab and run:
   ```
   python seed.py
   ```
8. Note the backend's public URL, e.g. `https://mathflow-backend.onrender.com`

**3. Frontend — Render Static Site**
1. New → Static Site → same GitHub repo
2. Root directory: `frontend`
3. Build command: `npm install && npm run build`
4. Publish directory: `dist`
5. Environment variable: `VITE_API_URL` = the backend URL from step 2.8
6. Deploy — note the static site URL, e.g. `https://mathflow-frontend.onrender.com`

**4. Close the loop**
- Go back to the backend service → set `CORS_ORIGIN` to the frontend's actual Render URL → manual redeploy (env var changes need a redeploy to take effect)
- Visit the frontend URL — that's your shareable link

**Notes specific to Render free tier:**
- Free web services spin down after 15 min idle and take ~30-50s to wake on the next request — expect a slow first load after inactivity
- Free Postgres databases expire after 90 days unless upgraded — fine for a demo/portfolio project, just be aware
