"""Progress/analytics endpoints, ported from
backend-node-archive/src/controllers/progressController.js."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models import QuizResult, Topic
from app.progress import build_topic_status_map

router = APIRouter(prefix="/api/progress", tags=["progress"])


@router.get("")
@router.get("/")
def get_progress(current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    status_map = build_topic_status_map(db, current_user["id"])

    topics = []
    for entry in status_map.values():
        topic = entry["topic"]
        pretest_result = entry["pretest_result"]
        game_progress_list = entry["game_progress_list"]
        quiz_result_list = entry["quiz_result_list"]

        quiz_scores = [r.score for r in quiz_result_list]
        average_quiz_score = round(sum(quiz_scores) / len(quiz_scores)) if quiz_scores else None

        activity_dates = []
        if pretest_result and pretest_result.completed_at:
            activity_dates.append(pretest_result.completed_at)
        for g in game_progress_list:
            activity_dates.append(g.completed_at or g.started_at)
        for q in quiz_result_list:
            activity_dates.append(q.submitted_at)
        activity_dates = [d for d in activity_dates if d is not None]

        last_activity_at = max(activity_dates).isoformat() + "Z" if activity_dates else None

        topics.append(
            {
                "topicId": str(topic.id),
                "topicName": topic.name,
                "status": entry["status"],
                "pretestScore": pretest_result.score if pretest_result else None,
                "gamesCompleted": sum(1 for g in game_progress_list if g.completed),
                "quizScores": quiz_scores,
                "averageQuizScore": average_quiz_score,
                "lastActivityAt": last_activity_at,
            }
        )

    topics_completed = sum(1 for t in topics if t["status"] == "completed")
    all_quiz_scores = [s for t in topics for s in t["quizScores"]]
    average_score = round(sum(all_quiz_scores) / len(all_quiz_scores)) if all_quiz_scores else 0

    return {
        "overallStats": {
            "topicsCompleted": topics_completed,
            "totalTopics": len(topics),
            "averageScore": average_score,
        },
        "topics": topics,
    }


@router.get("/graph-data")
def get_graph_data(current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    results = (
        db.query(QuizResult)
        .filter(QuizResult.user_id == current_user["id"])
        .order_by(QuizResult.submitted_at.asc())
        .all()
    )

    topic_names = {t.id: t.name for t in db.query(Topic).all()}

    graph_data = [
        {
            "date": r.submitted_at.date().isoformat(),
            "score": r.score,
            "topic": topic_names.get(r.topic_id),
        }
        for r in results
    ]

    return {"graphData": graph_data}
