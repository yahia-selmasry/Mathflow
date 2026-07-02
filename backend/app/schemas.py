"""
Pydantic request/response schemas, mirroring
backend-node-archive/src/middleware/validate.js validation rules exactly:
  - email: valid format
  - password: 8+ chars
  - grade: 9 or 10
  - hobbyPreference: one of the 8 allowed hobbies

Field names use camelCase aliases to match the documented JSON contract
(PRD Section 6), while Python attributes stay snake_case.
"""
import re
from typing import List, Optional, Union

from pydantic import BaseModel, Field, field_validator

EMAIL_REGEX = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
ALLOWED_HOBBIES = ["gaming", "sports", "music", "art", "coding", "anime", "fitness", "cooking"]
ALLOWED_GRADES = [9, 10]


class SignupRequest(BaseModel):
    email: str
    password: str
    grade: Union[int, str]
    displayName: Optional[str] = None
    hobbyPreference: str

    @field_validator("email")
    @classmethod
    def validate_email(cls, v):
        if not isinstance(v, str) or not EMAIL_REGEX.match(v):
            raise ValueError("email must be a valid email address")
        return v

    @field_validator("password")
    @classmethod
    def validate_password(cls, v):
        if not isinstance(v, str) or len(v) < 8:
            raise ValueError("password must be at least 8 characters")
        return v

    @field_validator("grade")
    @classmethod
    def validate_grade(cls, v):
        try:
            grade_num = int(v)
        except (TypeError, ValueError):
            raise ValueError("grade must be 9 or 10")
        if grade_num not in ALLOWED_GRADES:
            raise ValueError("grade must be 9 or 10")
        return grade_num

    @field_validator("hobbyPreference")
    @classmethod
    def validate_hobby(cls, v):
        if v not in ALLOWED_HOBBIES:
            raise ValueError(f"hobbyPreference must be one of: {', '.join(ALLOWED_HOBBIES)}")
        return v


class LoginRequest(BaseModel):
    email: str
    password: str

    @field_validator("email")
    @classmethod
    def validate_email(cls, v):
        if not isinstance(v, str) or not EMAIL_REGEX.match(v):
            raise ValueError("email must be a valid email address")
        return v

    @field_validator("password")
    @classmethod
    def validate_password(cls, v):
        if not v or not isinstance(v, str):
            raise ValueError("password is required")
        return v


class PretestAnswer(BaseModel):
    questionId: str
    answer: str


class PretestSubmitRequest(BaseModel):
    answers: List[PretestAnswer] = Field(default_factory=list)


class QuizAnswer(BaseModel):
    quizId: str
    answer: str


class QuizSubmitRequest(BaseModel):
    answers: List[QuizAnswer] = Field(default_factory=list)


class GameSubmitRequest(BaseModel):
    answer: Optional[object] = None
    hintsUsed: Optional[int] = None
