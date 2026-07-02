"""Game endpoints, ported from backend-node-archive/src/controllers/gamesController.js."""
from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.core.errors import AppError
from app.models import Game, GameProgress, Topic, User
from app.schemas import GameSubmitRequest

router = APIRouter(prefix="/api/games", tags=["games"])


@router.get("/{topic_id}")
def list_games_for_topic(
    topic_id: str,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not topic:
        raise AppError(404, "Topic not found")

    user = db.query(User).filter(User.id == current_user["id"]).first()
    hobby = user.hobby_preference or "gaming"

    games = (
        db.query(Game)
        .filter(Game.topic_id == topic_id, Game.hobby == hobby)
        .order_by(Game.game_type.asc())  # equation_solver before real_world_challenge
        .all()
    )

    game_ids = [g.id for g in games]
    progress_rows = (
        db.query(GameProgress)
        .filter(GameProgress.user_id == current_user["id"], GameProgress.game_id.in_(game_ids))
        .all()
        if game_ids
        else []
    )
    progress_by_game = {p.game_id: p for p in progress_rows}

    payload = []
    for g in games:
        progress = progress_by_game.get(g.id)
        if progress:
            status = "completed" if progress.completed else "in_progress"
        else:
            status = "not_started"
        content = g.content or {}
        payload.append(
            {
                "id": str(g.id),
                "type": g.game_type,
                "title": content.get("title"),
                "scenario": content.get("scenario"),
                "status": status,
            }
        )

    return {"games": payload}


@router.post("/{game_id}/start")
def start_game(
    game_id: str,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    game = db.query(Game).filter(Game.id == game_id).first()
    if not game:
        raise AppError(404, "Game not found")

    # Create the progress record on first start; on subsequent starts,
    # leave existing attempts/score untouched (attempts increments on submit).
    existing = (
        db.query(GameProgress)
        .filter(GameProgress.user_id == current_user["id"], GameProgress.game_id == game_id)
        .first()
    )
    if not existing:
        db.add(
            GameProgress(
                user_id=current_user["id"],
                game_id=game_id,
                topic_id=game.topic_id,
                completed=False,
            )
        )
        db.commit()

    return {"gameId": str(game.id), "content": game.content}


def _grade_equation_solver(content: dict, answer):
    correct = str(answer).strip().lower() == str(content.get("correctAnswer")).strip().lower()
    return {"correct": correct, "correctCount": 1 if correct else 0, "totalCount": 1}


def _grade_real_world_challenge(content: dict, answer):
    # answer is expected to be an array of { questionId, answer } for the
    # multi-question multiple-choice format.
    questions = content.get("questions") or []
    submitted = answer if isinstance(answer, list) else []
    submitted_by_id = {a.get("questionId"): a.get("answer") for a in submitted if isinstance(a, dict)}

    correct_count = 0
    for q in questions:
        given = submitted_by_id.get(q.get("id"))
        if isinstance(given, str) and given.strip().lower() == str(q.get("correctAnswer")).strip().lower():
            correct_count += 1

    total_count = len(questions) or 1
    return {
        "correct": correct_count == len(questions),
        "correctCount": correct_count,
        "totalCount": total_count,
    }


@router.post("/{game_id}/submit")
def submit_game(
    game_id: str,
    payload: GameSubmitRequest,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    game = db.query(Game).filter(Game.id == game_id).first()
    if not game:
        raise AppError(404, "Game not found")

    content = game.content or {}
    if game.game_type == "equation_solver":
        result = _grade_equation_solver(content, payload.answer)
    else:
        result = _grade_real_world_challenge(content, payload.answer)

    raw_score = round((result["correctCount"] / result["totalCount"]) * 100)
    hints_used = payload.hintsUsed
    hint_penalty = min(hints_used, 5) * 5 if isinstance(hints_used, int) else 0
    score = max(0, raw_score - hint_penalty)

    existing = (
        db.query(GameProgress)
        .filter(GameProgress.user_id == current_user["id"], GameProgress.game_id == game_id)
        .first()
    )

    if existing:
        existing.completed = True
        existing.score = score
        existing.attempts = (existing.attempts or 1) + 1
        existing.completed_at = datetime.now(timezone.utc)
        progress = existing
    else:
        progress = GameProgress(
            user_id=current_user["id"],
            game_id=game_id,
            topic_id=game.topic_id,
            completed=True,
            score=score,
            completed_at=datetime.now(timezone.utc),
        )
        db.add(progress)
    db.commit()
    db.refresh(progress)

    if game.game_type == "equation_solver":
        if result["correct"]:
            suffix = f" using {hints_used} hint(s)" if hints_used else ""
            feedback = f"Correct! You solved it{suffix}."
        else:
            feedback = f"Not quite. The correct answer was {content.get('correctAnswer')}."
    else:
        feedback = f"You got {result['correctCount']}/{result['totalCount']} correct."

    return {
        "correct": result["correct"],
        "score": progress.score,
        "feedback": feedback,
        "nextAction": "game_complete",
    }
