"""
FastAPI application entrypoint, ported from
backend-node-archive/src/app.js + server.js.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.errors import register_error_handlers
from app.routers import auth, games, pretests, progress, quizzes, topics

app = FastAPI(title="MathFlow API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.CORS_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

register_error_handlers(app)


@app.get("/health")
def health():
    return {"status": "ok"}


app.include_router(auth.router)
app.include_router(topics.router)
app.include_router(pretests.router)
app.include_router(games.router)
app.include_router(quizzes.router)
app.include_router(progress.router)
