"""Topic endpoints, ported from backend-node-archive/src/controllers/topicsController.js."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.core.errors import AppError
from app.models import Pretest, Topic
from app.progress import build_topic_status_map

router = APIRouter(prefix="/api/topics", tags=["topics"])


@router.get("")
@router.get("/")
def list_topics(current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    status_map = build_topic_status_map(db, current_user["id"])

    topics = [
        {
            "id": str(entry["topic"].id),
            "name": entry["topic"].name,
            "order": entry["topic"].order_num,
            "status": entry["status"],
        }
        for entry in status_map.values()
    ]

    return {"topics": topics}


@router.get("/{topic_id}")
def get_topic(
    topic_id: str,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not topic:
        raise AppError(404, "Topic not found")

    questions = (
        db.query(Pretest).filter(Pretest.topic_id == topic_id).order_by(Pretest.created_at.asc()).all()
    )

    return {
        "topic": {
            "id": str(topic.id),
            "name": topic.name,
            "description": topic.description,
            "pretest_questions": [
                {
                    "id": str(q.id),
                    "question_text": q.question_text,
                    "options": q.options,
                    "type": q.question_type or "multiple_choice",
                }
                for q in questions
            ],
        }
    }
