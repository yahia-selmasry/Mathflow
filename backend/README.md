# MathFlow Backend (Python / FastAPI)

Python rewrite of the MathFlow API. Implements the same contract as the
archived Node/Express version in `../backend-node-archive/` — same routes,
JSON field names, status codes, and business logic (see PRD Sections 5, 6, 8).

## Stack

- FastAPI (routing, validation, OpenAPI)
- SQLAlchemy 2.x (sync ORM, psycopg2 driver)
- Alembic (migrations)
- PostgreSQL 14+
- PyJWT + bcrypt (auth)

## Project layout

```
app/
  main.py              FastAPI app, CORS, router registration
  models.py            SQLAlchemy models (tables match PRD Section 5 exactly)
  schemas.py           Pydantic request schemas (signup/login/pretest/quiz/game)
  serializers.py       User -> public JSON shape
  progress.py          Shared topic status/unlock computation
  core/
    config.py          Env var loading (DATABASE_URL, JWT_SECRET, etc.)
    database.py        SQLAlchemy engine/session
    security.py        JWT signing/verification, bcrypt hashing
    deps.py             get_current_user dependency (Bearer token auth)
    errors.py           AppError + centralized exception handlers
  routers/
    auth.py, topics.py, pretests.py, games.py, quizzes.py, progress.py
alembic/                Migrations (0001_initial_schema mirrors prisma/migrations/0_init)
seed.py                 Seeds topics, pretest/quiz questions, 64 hobby games
requirements.txt
.env.example
```

## Local development

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

cp .env.example .env   # fill in DATABASE_URL / JWT_SECRET

alembic upgrade head
python seed.py

uvicorn app.main:app --reload --port 3000
```

API is served at `http://localhost:3000`, matching the Node version's
default port and `/api/*` route prefixes. Interactive docs available at
`/docs`.

## Environment variables

Same names as the Node backend:

```
DATABASE_URL=postgresql://user:pass@localhost:5432/mathflow_db
JWT_SECRET=<random-32-char-string>
JWT_EXPIRE_DAYS=7
PORT=3000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

## Deployment (Render)

- **Build Command:** `pip install -r requirements.txt && alembic upgrade head`
- **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`

Render injects `PORT`; the start command reads it directly via `$PORT`
rather than through `app.core.config.settings.PORT` (uvicorn's `--port`
flag takes precedence at the process level).

## Migrations

```bash
alembic revision --autogenerate -m "description"
alembic upgrade head
alembic downgrade -1
```

## Seeding

`python seed.py` is idempotent: topics are upserted by name, and
pretests/quizzes/games are deleted and re-inserted per topic on each run.
