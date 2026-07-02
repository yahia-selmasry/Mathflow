"""
Auth dependency, mirroring backend-node-archive/src/middleware/auth.js.

Verifies the Bearer JWT and returns { id, email }. MathFlow uses stateless
JWTs (no server-side session store); logout is a client-side no-op.
"""
import jwt as pyjwt
from fastapi import Depends, Request

from app.core.errors import AppError
from app.core.security import decode_token


def get_current_user(request: Request) -> dict:
    header = request.headers.get("authorization") or ""
    parts = header.split(" ")
    if len(parts) != 2 or parts[0] != "Bearer" or not parts[1]:
        raise AppError(401, "Missing or malformed Authorization header")

    token = parts[1]
    try:
        payload = decode_token(token)
    except pyjwt.PyJWTError:
        raise AppError(401, "Invalid or expired token")

    return {"id": payload.get("sub"), "email": payload.get("email")}
