"""Auth endpoints, ported from backend-node-archive/src/controllers/authController.js."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.core.errors import AppError
from app.core.security import hash_password, sign_token, verify_password
from app.models import User
from app.schemas import LoginRequest, SignupRequest
from app.serializers import serialize_user

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/signup", status_code=201)
def signup(payload: SignupRequest, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == payload.email).first()
    if existing:
        raise AppError(409, "An account with this email already exists")

    user = User(
        email=payload.email,
        password_hash=hash_password(payload.password),
        display_name=payload.displayName,
        grade=payload.grade,
        hobby_preference=payload.hobbyPreference,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = sign_token(user.id, user.email)
    return {"token": token, "user": serialize_user(user)}


@router.post("/login", status_code=200)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user:
        raise AppError(401, "Invalid email or password")

    if not verify_password(payload.password, user.password_hash):
        raise AppError(401, "Invalid email or password")

    token = sign_token(user.id, user.email)
    return {"token": token, "user": serialize_user(user)}


# JWTs are stateless in this implementation; logout is a no-op on the
# server (the client discards the token). Endpoint exists to satisfy the
# API contract and gives a natural place to add token blocklisting later.
@router.post("/logout", status_code=200)
def logout(current_user: dict = Depends(get_current_user)):
    return {"message": "Logged out"}
