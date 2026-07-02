"""Pretest submission endpoint, ported from
backend-node-archive/src/controllers/pretestsController.js."""
from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.core.errors import AppError
from app.models import Pretest, PretestResult, Topic
from app.schemas import PretestSubmitRequest

router = APIRouter(prefix="/api/pretests", tags=["pretests"])

PASS_THRESHOLD = 3  # out of 5 (60%)


@router.post("/{topic_id}/submit")
def submit_pretest(
    topic_id: str,
    payload: PretestSubmitRequest,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not payload.answers:
        raise AppError(400, "answers must be a non-empty array of { questionId, answer }")

    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not topic:
        raise AppError(404, "Topic not found")

    questions = db.query(Pretest).filter(Pretest.topic_id == topic_id).all()
    question_by_id = {str(q.id): q for q in questions}

    score = 0
    for submitted in payload.answers:
        question = question_by_id.get(submitted.questionId)
        if not question:
            continue
        if submitted.answer.strip().lower() == (question.correct_answer or "").strip().lower():
            score += 1

    passed = score >= PASS_THRESHOLD

    existing = (
        db.query(PretestResult)
        .filter(PretestResult.user_id == current_user["id"], PretestResult.topic_id == topic_id)
        .first()
    )
    if existing:
        existing.score = score
        existing.passed = passed
        existing.completed_at = datetime.now(timezone.utc)
    else:
        db.add(
            PretestResult(
                user_id=current_user["id"],
                topic_id=topic_id,
                score=score,
                passed=passed,
            )
        )
    db.commit()

    feedback = (
        f"Great! You got {score}/5 correct. Ready for games?"
        if passed
        else f"You got {score}/5 correct. You can try again or skip to games."
    )

    return {
        "score": score,
        "passed": passed,
        "feedback": feedback,
        "nextStep": "games",
    }
