# Changelog

All notable changes to the MathFlow project are logged here.

## 2026-07-01

### Setup
- Initialized git repository, committed PRD.md
- Created log.md

### Backend (`backend/`) — Express + PostgreSQL + Prisma
- Full REST API per PRD Section 6: auth (signup/login/logout), topics, pretests, games, quizzes, progress + graph-data endpoints
- Prisma schema matching PRD Section 5 (users, topics, pretests, pretest_results, games, game_progress, quizzes, quiz_results) with initial migration
- JWT auth middleware (`Authorization: Bearer <token>`), bcrypt password hashing, input validation middleware, centralized error handler
- Error response shape: `{ "error": { "message": "...", "details": [...] } }` (details on 400s only)
- Seed script (`prisma/seed.js`, idempotent): 4 topics, 20 pretest questions, 20 quiz questions, 64 hobby-templated games (2 types × 8 hobbies × 4 topics)
- `npm install` succeeded locally (package-lock.json generated), `npx prisma generate` succeeded, syntax-checked all source files
- Not yet run against a live Postgres instance (none configured in this environment)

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

**Backend:**
```bash
cd backend
cp .env.example .env   # fill in a real DATABASE_URL and JWT_SECRET
npm install
npx prisma migrate deploy
npm run prisma:seed
npm run dev             # http://localhost:3000
```

**Frontend:**
```bash
cd frontend
cp .env.example .env    # VITE_API_URL=http://localhost:3000
npm install
npm run dev              # http://localhost:5173
```

## Deploying (you run these — requires your own accounts)

**Database (Neon or Railway Postgres):**
1. Create a free Postgres instance at neon.tech or railway.app
2. Copy the connection string into `DATABASE_URL`

**Backend (Railway):**
```bash
npm install -g @railway/cli
railway login
cd backend
railway init
railway up
railway variables set DATABASE_URL=... JWT_SECRET=... JWT_EXPIRE_DAYS=7 NODE_ENV=production CORS_ORIGIN=<your-vercel-url>
railway run npx prisma migrate deploy
railway run npm run prisma:seed
```

**Frontend (Vercel):**
```bash
npm install -g vercel
cd frontend
vercel login
vercel --prod
# set VITE_API_URL env var in Vercel dashboard to your Railway backend URL
```

Once both are deployed, update `CORS_ORIGIN` on the backend to the final Vercel URL and redeploy.
