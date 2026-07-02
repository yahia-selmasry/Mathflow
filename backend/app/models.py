"""
SQLAlchemy models translated 1:1 from backend-node-archive/prisma/schema.prisma
and PRD Section 5's raw SQL. Table/column names, FKs, indexes, and
constraints are preserved exactly.
"""
import uuid

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
    func,
    text,
)
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import relationship

from app.core.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("gen_random_uuid()"))
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    display_name = Column(String(100), nullable=True)
    grade = Column(Integer, nullable=True)
    hobby_preference = Column(String(50), nullable=True)
    created_at = Column(DateTime, nullable=False, server_default=func.now())
    updated_at = Column(DateTime, nullable=False, server_default=func.now(), onupdate=func.now())

    __table_args__ = (
        CheckConstraint("grade IN (9, 10)", name="users_grade_check"),
    )


class Topic(Base):
    __tablename__ = "topics"

    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("gen_random_uuid()"))
    name = Column(String(100), nullable=False)
    subject = Column(String(50), nullable=True, server_default="math")
    description = Column(Text, nullable=True)
    order_num = Column(Integer, nullable=True)
    created_at = Column(DateTime, nullable=False, server_default=func.now())


class Pretest(Base):
    __tablename__ = "pretests"

    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("gen_random_uuid()"))
    topic_id = Column(UUID(as_uuid=True), ForeignKey("topics.id", ondelete="CASCADE"))
    question_text = Column(Text, nullable=False)
    question_type = Column(String(20), nullable=True, server_default="multiple_choice")
    options = Column(JSONB, nullable=True)
    correct_answer = Column(String(100), nullable=True)
    created_at = Column(DateTime, nullable=False, server_default=func.now())


class PretestResult(Base):
    __tablename__ = "pretest_results"

    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("gen_random_uuid()"))
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"))
    topic_id = Column(UUID(as_uuid=True), ForeignKey("topics.id", ondelete="CASCADE"))
    score = Column(Integer, nullable=True)
    passed = Column(Boolean, nullable=True)
    completed_at = Column(DateTime, nullable=False, server_default=func.now())

    __table_args__ = (
        UniqueConstraint("user_id", "topic_id", name="pretest_results_user_id_topic_id_key"),
    )


class Game(Base):
    __tablename__ = "games"

    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("gen_random_uuid()"))
    topic_id = Column(UUID(as_uuid=True), ForeignKey("topics.id", ondelete="CASCADE"))
    game_type = Column(String(50), nullable=True)
    hobby = Column(String(50), nullable=True)
    content = Column(JSONB, nullable=True)
    created_at = Column(DateTime, nullable=False, server_default=func.now())


class GameProgress(Base):
    __tablename__ = "game_progress"

    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("gen_random_uuid()"))
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"))
    game_id = Column(UUID(as_uuid=True), ForeignKey("games.id", ondelete="CASCADE"))
    topic_id = Column(UUID(as_uuid=True), ForeignKey("topics.id", ondelete="CASCADE"))
    completed = Column(Boolean, nullable=True, server_default=text("false"))
    score = Column(Integer, nullable=True)
    attempts = Column(Integer, nullable=True, server_default=text("1"))
    started_at = Column(DateTime, nullable=False, server_default=func.now())
    completed_at = Column(DateTime, nullable=True)

    __table_args__ = (
        UniqueConstraint("user_id", "game_id", name="game_progress_user_id_game_id_key"),
    )


class Quiz(Base):
    __tablename__ = "quizzes"

    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("gen_random_uuid()"))
    topic_id = Column(UUID(as_uuid=True), ForeignKey("topics.id", ondelete="CASCADE"))
    question_text = Column(Text, nullable=False)
    options = Column(JSONB, nullable=True)
    correct_answer = Column(String(100), nullable=True)
    difficulty = Column(Integer, nullable=True)
    created_at = Column(DateTime, nullable=False, server_default=func.now())


class QuizResult(Base):
    __tablename__ = "quiz_results"

    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("gen_random_uuid()"))
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"))
    topic_id = Column(UUID(as_uuid=True), ForeignKey("topics.id", ondelete="CASCADE"))
    quiz_id = Column(UUID(as_uuid=True), ForeignKey("quizzes.id", ondelete="CASCADE"))
    score = Column(Integer, nullable=True)
    submitted_at = Column(DateTime, nullable=False, server_default=func.now())
