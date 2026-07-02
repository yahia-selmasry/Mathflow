"""
Computes per-topic status for a user across all topics in one pass.
Ported from backend-node-archive/src/utils/progress.js.

Status rules:
 - "completed": user has a quiz_result for the topic
 - "in_progress": user has started (pretest attempted, or any game
   progress) but hasn't completed the quiz yet
 - "not_started": no activity at all on the topic

Sequential unlocking: topic N is playable once topic N-1 is completed
(topics ordered by order_num). Topic 1 is always unlocked. "locked" is
layered on top of the three statuses above for topics not yet reached.
"""
from sqlalchemy import asc
from sqlalchemy.orm import Session

from app.models import GameProgress, PretestResult, QuizResult, Topic


def build_topic_status_map(db: Session, user_id: str) -> dict:
    topics = db.query(Topic).order_by(asc(Topic.order_num)).all()

    pretest_results = db.query(PretestResult).filter(PretestResult.user_id == user_id).all()
    game_progress_rows = db.query(GameProgress).filter(GameProgress.user_id == user_id).all()
    quiz_results = (
        db.query(QuizResult)
        .filter(QuizResult.user_id == user_id)
        .order_by(asc(QuizResult.submitted_at))
        .all()
    )

    pretest_by_topic = {r.topic_id: r for r in pretest_results}

    game_progress_by_topic = {}
    for gp in game_progress_rows:
        game_progress_by_topic.setdefault(gp.topic_id, []).append(gp)

    quiz_results_by_topic = {}
    for qr in quiz_results:
        quiz_results_by_topic.setdefault(qr.topic_id, []).append(qr)

    result = {}
    previous_completed = True  # topic 1 always unlocked

    for topic in topics:
        pretest_result = pretest_by_topic.get(topic.id)
        game_progress_list = game_progress_by_topic.get(topic.id, [])
        quiz_result_list = quiz_results_by_topic.get(topic.id, [])

        completed = len(quiz_result_list) > 0
        started = pretest_result is not None or len(game_progress_list) > 0 or completed

        status = "not_started"
        if completed:
            status = "completed"
        elif started:
            status = "in_progress"

        locked = not previous_completed

        result[topic.id] = {
            "topic": topic,
            "status": status,
            "locked": locked,
            "pretest_result": pretest_result,
            "game_progress_list": game_progress_list,
            "quiz_result_list": quiz_result_list,
        }

        previous_completed = completed

    return result
