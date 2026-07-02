"""
Environment configuration, mirroring backend-node-archive/src/config/env.js.

Reads DATABASE_URL, JWT_SECRET, JWT_EXPIRE_DAYS, PORT, NODE_ENV-equivalent
(APP_ENV) and CORS_ORIGIN from the environment, with the same defaults as
the Node implementation.
"""
import os

from dotenv import load_dotenv

load_dotenv()


def _required(name: str, fallback: str = None) -> str:
    value = os.environ.get(name, fallback)
    if value is None:
        raise RuntimeError(f"Missing required environment variable: {name}")
    return value


class Settings:
    DATABASE_URL: str = _required("DATABASE_URL")
    JWT_SECRET: str = _required("JWT_SECRET")
    JWT_EXPIRE_DAYS: int = int(os.environ.get("JWT_EXPIRE_DAYS", "7"))
    PORT: int = int(os.environ.get("PORT", "3000"))
    # NODE_ENV-equivalent. Accept APP_ENV first, fall back to NODE_ENV for
    # drop-in compatibility with existing deployment configs.
    NODE_ENV: str = os.environ.get("APP_ENV") or os.environ.get("NODE_ENV") or "development"
    CORS_ORIGIN: str = os.environ.get("CORS_ORIGIN", "http://localhost:5173")


settings = Settings()
