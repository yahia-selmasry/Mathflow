"""Quiz endpoints, ported from backend-node-archive/src/controllers/quizzesController.js."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.core.errors import AppError
from app.models import Game, GameProgress, Quiz, QuizResult, Topic, User
from app.schemas import QuizSubmitRequest

router = APIRouter(prefix="/api/quizzes", tags=["quizzes"])

POINTS_PER_CORRECT = 20  # 5 questions x 20 = 100 max


def _assert_games_completed(db: Session, user_id: str, topic_id: str, hobby: str):
    """Both games (equation_solver + real_world_challenge, for the user's
    hobby) in the topic must be completed before the quiz unlocks."""
    games = db.query(Game).filter(Game.topic_id == topic_id, Game.hobby == hobby).all()
    if not games:
        raise AppError(404, "No games configured for this topic/hobby")

    game_ids = [g.id for g in games]
    progress = (
        db.query(GameProgress)
        .filter(GameProgress.user_id == user_id, GameProgress.game_id.in_(game_ids))
        .all()
    )
    completed_game_ids = {p.game_id for p in progress if p.completed}

    all_complete = all(g.id in completed_game_ids for g in games)
    if not all_complete:
        raise AppError(403, "Both games for this topic must be completed before taking the quiz")


@router.get("/{topic_id}")
def list_quizzes_for_topic(
    topic_id: str,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not topic:
        raise AppError(404, "Topic not found")

    user = db.query(User).filter(User.id == current_user["id"]).first()
    _assert_games_completed(db, current_user["id"], topic_id, user.hobby_preference or "gaming")

    quizzes = (
        db.query(Quiz).filter(Quiz.topic_id == topic_id).order_by(Quiz.created_at.asc()).all()
    )

    return {
        "quizzes": [
            {
                "id": str(q.id),
                "question_text": q.question_text,
                "options": q.options,
                "type": "multiple_choice",
            }
            for q in quizzes
        ]
    }


@router.post("/{topic_id}/submit")
def submit_quiz(
    topic_id: str,
    payload: QuizSubmitRequest,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not payload.answers:
        raise AppError(400, "answers must be a non-empty array of { quizId, answer }")

    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not topic:
        raise AppError(404, "Topic not found")

    user = db.query(User).filter(User.id == current_user["id"]).first()
    _assert_games_completed(db, current_user["id"], topic_id, user.hobby_preference or "gaming")

    quiz_questions = db.query(Quiz).filter(Quiz.topic_id == topic_id).all()
    quiz_by_id = {str(q.id): q for q in quiz_questions}

    correct_answers = 0
    for submitted in payload.answers:
        question = quiz_by_id.get(submitted.quizId)
        if not question:
            continue
        if submitted.answer.strip().lower() == (question.correct_answer or "").strip().lower():
            correct_answers += 1

    total_questions = len(quiz_questions)
    score = min(100, correct_answers * POINTS_PER_CORRECT)

    # Store one quiz_result row referencing the first quiz question as the
    # representative quiz_id for this attempt (schema ties each result to a
    # single quiz row, while the attempt covers the full set).
    primary_quiz_id = quiz_questions[0].id if quiz_questions else None
    if primary_quiz_id:
        db.add(
            QuizResult(
                user_id=current_user["id"],
                topic_id=topic_id,
                quiz_id=primary_quiz_id,
                score=score,
            )
        )
        db.commit()

    if score >= 80:
        prefix = "Excellent work!"
    elif score >= 60:
        prefix = "Good job!"
    else:
        prefix = "Keep practicing!"

    return {
        "score": score,
        "totalQuestions": total_questions,
        "correctAnswers": correct_answers,
        "feedback": f"{prefix} {correct_answers}/{total_questions} correct.",
        "topicStatus": "completed",
    }
