"""
Seeds the MathFlow database with topics, pretest questions, quiz questions,
and hobby-templated games.

Translated 1:1 from backend-node-archive/prisma/seed.js — same topics,
questions, and game-content templating logic, just ported to Python/SQLAlchemy.
Idempotent: re-running updates topics in place and replaces
pretests/quizzes/games per topic.

Usage:
    python seed.py
"""
from app.core.database import SessionLocal
from app.models import Game, Pretest, Quiz, Topic

HOBBIES = ["gaming", "sports", "music", "art", "coding", "anime", "fitness", "cooking"]

# ---------------------------------------------------------------------------
# Topics
# ---------------------------------------------------------------------------
TOPICS = [
    {
        "key": "linear-equations",
        "name": "Linear Equations",
        "description": "Solving equations of the form ax + b = c.",
        "orderNum": 1,
    },
    {
        "key": "systems-of-equations",
        "name": "Systems of Equations",
        "description": "Solving 2x2 systems of linear equations using substitution or elimination.",
        "orderNum": 2,
    },
    {
        "key": "quadratics",
        "name": "Quadratics",
        "description": "Solving quadratic equations of the form ax^2 + bx + c = 0.",
        "orderNum": 3,
    },
    {
        "key": "factoring",
        "name": "Factoring",
        "description": "Factoring polynomials, including GCF and trinomial factoring.",
        "orderNum": 4,
    },
]

# ---------------------------------------------------------------------------
# Pretest questions (5 per topic, 20 total)
# ---------------------------------------------------------------------------
PRETESTS = {
    "linear-equations": [
        {
            "questionText": "Solve for x: 2x + 3 = 7",
            "options": ["x = 1", "x = 2", "x = 3", "x = 4"],
            "correctAnswer": "x = 2",
        },
        {
            "questionText": "Solve for x: 5x - 10 = 15",
            "options": ["x = 1", "x = 3", "x = 5", "x = 7"],
            "correctAnswer": "x = 5",
        },
        {
            "questionText": "Solve for x: 3(x + 2) = 18",
            "options": ["x = 2", "x = 4", "x = 6", "x = 8"],
            "correctAnswer": "x = 4",
        },
        {
            "questionText": "Solve for x: 4x + 7 = 2x + 15",
            "options": ["x = 2", "x = 4", "x = 6", "x = 8"],
            "correctAnswer": "x = 4",
        },
        {
            "questionText": "Solve for x: -2x + 9 = 1",
            "options": ["x = -4", "x = 4", "x = 5", "x = -5"],
            "correctAnswer": "x = 4",
        },
    ],
    "systems-of-equations": [
        {
            "questionText": "Solve the system: x + y = 10, x - y = 2. What is x?",
            "options": ["x = 4", "x = 5", "x = 6", "x = 8"],
            "correctAnswer": "x = 6",
        },
        {
            "questionText": "Solve the system: y = 2x, x + y = 12. What is x?",
            "options": ["x = 2", "x = 3", "x = 4", "x = 6"],
            "correctAnswer": "x = 4",
        },
        {
            "questionText": "Solve the system: 2x + y = 11, x - y = 1. What is y?",
            "options": ["y = 2", "y = 3", "y = 4", "y = 5"],
            "correctAnswer": "y = 3",
        },
        {
            "questionText": "Solve the system: x + 2y = 8, x = 2y. What is y?",
            "options": ["y = 1", "y = 2", "y = 3", "y = 4"],
            "correctAnswer": "y = 2",
        },
        {
            "questionText": "Solve the system: 3x + y = 9, y = x + 1. What is x?",
            "options": ["x = 1", "x = 2", "x = 3", "x = 4"],
            "correctAnswer": "x = 2",
        },
    ],
    "quadratics": [
        {
            "questionText": "Solve: x^2 - 9 = 0",
            "options": ["x = 3 or x = -3", "x = 9 or x = -9", "x = 3 only", "x = 0 only"],
            "correctAnswer": "x = 3 or x = -3",
        },
        {
            "questionText": "Solve: x^2 - 5x + 6 = 0",
            "options": ["x = 2 or x = 3", "x = 1 or x = 6", "x = -2 or x = -3", "x = 6 or x = -1"],
            "correctAnswer": "x = 2 or x = 3",
        },
        {
            "questionText": "Solve: x^2 + 4x = 0",
            "options": ["x = 0 or x = -4", "x = 0 or x = 4", "x = -4 only", "x = 4 only"],
            "correctAnswer": "x = 0 or x = -4",
        },
        {
            "questionText": "What is the vertex form concept: which value of x minimizes x^2 - 6x + 5?",
            "options": ["x = 2", "x = 3", "x = 4", "x = 5"],
            "correctAnswer": "x = 3",
        },
        {
            "questionText": "Solve using the quadratic formula: x^2 - 2x - 3 = 0",
            "options": ["x = 3 or x = -1", "x = 1 or x = -3", "x = -3 or x = -1", "x = 3 or x = 1"],
            "correctAnswer": "x = 3 or x = -1",
        },
    ],
    "factoring": [
        {
            "questionText": "Factor: x^2 + 5x + 6",
            "options": ["(x+2)(x+3)", "(x+1)(x+6)", "(x+2)(x+4)", "(x-2)(x-3)"],
            "correctAnswer": "(x+2)(x+3)",
        },
        {
            "questionText": "Factor: x^2 - 16",
            "options": ["(x-4)(x+4)", "(x-8)(x+2)", "(x-16)(x+1)", "(x-4)(x-4)"],
            "correctAnswer": "(x-4)(x+4)",
        },
        {
            "questionText": "Factor out the GCF: 6x^2 + 9x",
            "options": ["3x(2x + 3)", "2x(3x + 4)", "3(2x^2 + 3x)", "6x(x + 9)"],
            "correctAnswer": "3x(2x + 3)",
        },
        {
            "questionText": "Factor: x^2 - 7x + 10",
            "options": ["(x-2)(x-5)", "(x+2)(x+5)", "(x-1)(x-10)", "(x-2)(x+5)"],
            "correctAnswer": "(x-2)(x-5)",
        },
        {
            "questionText": "Factor: 2x^2 + 7x + 3",
            "options": ["(2x+1)(x+3)", "(2x+3)(x+1)", "(x+1)(x+3)", "(2x+7)(x+1)"],
            "correctAnswer": "(2x+1)(x+3)",
        },
    ],
}

# ---------------------------------------------------------------------------
# Quiz questions (5 per topic, mixed difficulty 1-5, 20 total)
# ---------------------------------------------------------------------------
QUIZZES = {
    "linear-equations": [
        {
            "questionText": "Solve for x: x + 6 = 11",
            "options": ["x = 4", "x = 5", "x = 6", "x = 17"],
            "correctAnswer": "x = 5",
            "difficulty": 1,
        },
        {
            "questionText": "Solve for x: 3x = 21",
            "options": ["x = 3", "x = 6", "x = 7", "x = 24"],
            "correctAnswer": "x = 7",
            "difficulty": 1,
        },
        {
            "questionText": "Solve for x: 4x - 5 = 11",
            "options": ["x = 2", "x = 3", "x = 4", "x = 6"],
            "correctAnswer": "x = 4",
            "difficulty": 2,
        },
        {
            "questionText": "Solve for x: 2(x - 3) = 4x - 10",
            "options": ["x = 1", "x = 2", "x = 3", "x = 4"],
            "correctAnswer": "x = 2",
            "difficulty": 3,
        },
        {
            "questionText": "Solve for x: (x/3) + 4 = 9",
            "options": ["x = 5", "x = 9", "x = 15", "x = 27"],
            "correctAnswer": "x = 15",
            "difficulty": 4,
        },
    ],
    "systems-of-equations": [
        {
            "questionText": "Solve the system: x + y = 7, x - y = 1. What is x?",
            "options": ["x = 3", "x = 4", "x = 5", "x = 6"],
            "correctAnswer": "x = 4",
            "difficulty": 1,
        },
        {
            "questionText": "Solve the system: y = x + 2, x + y = 10. What is x?",
            "options": ["x = 2", "x = 3", "x = 4", "x = 5"],
            "correctAnswer": "x = 4",
            "difficulty": 2,
        },
        {
            "questionText": "Solve the system: 2x + 3y = 12, x = 3. What is y?",
            "options": ["y = 1", "y = 2", "y = 3", "y = 4"],
            "correctAnswer": "y = 2",
            "difficulty": 2,
        },
        {
            "questionText": "Solve the system: 3x - y = 7, x + y = 5. What is x?",
            "options": ["x = 2", "x = 3", "x = 4", "x = 5"],
            "correctAnswer": "x = 3",
            "difficulty": 3,
        },
        {
            "questionText": "Solve the system: 2x + 2y = 16, 3x - y = 4. What is y?",
            "options": ["y = 2", "y = 3", "y = 4", "y = 5"],
            "correctAnswer": "y = 4",
            "difficulty": 5,
        },
    ],
    "quadratics": [
        {
            "questionText": "Solve: x^2 - 4 = 0",
            "options": ["x = 2 or x = -2", "x = 4 or x = -4", "x = 2 only", "x = -2 only"],
            "correctAnswer": "x = 2 or x = -2",
            "difficulty": 1,
        },
        {
            "questionText": "Solve: x^2 - 3x = 0",
            "options": ["x = 0 or x = 3", "x = 0 or x = -3", "x = 3 only", "x = -3 only"],
            "correctAnswer": "x = 0 or x = 3",
            "difficulty": 2,
        },
        {
            "questionText": "Solve: x^2 + x - 6 = 0",
            "options": ["x = 2 or x = -3", "x = -2 or x = 3", "x = 6 or x = -1", "x = 3 or x = -2"],
            "correctAnswer": "x = 2 or x = -3",
            "difficulty": 3,
        },
        {
            "questionText": "Solve: x^2 - 6x + 9 = 0",
            "options": ["x = 3 (double root)", "x = -3 (double root)", "x = 3 or x = -3", "x = 9 only"],
            "correctAnswer": "x = 3 (double root)",
            "difficulty": 4,
        },
        {
            "questionText": "Use the quadratic formula: 2x^2 - 3x - 2 = 0",
            "options": ["x = 2 or x = -0.5", "x = -2 or x = 0.5", "x = 1 or x = -2", "x = 2 or x = 0.5"],
            "correctAnswer": "x = 2 or x = -0.5",
            "difficulty": 5,
        },
    ],
    "factoring": [
        {
            "questionText": "Factor: x^2 + 7x + 12",
            "options": ["(x+3)(x+4)", "(x+2)(x+6)", "(x+1)(x+12)", "(x-3)(x-4)"],
            "correctAnswer": "(x+3)(x+4)",
            "difficulty": 1,
        },
        {
            "questionText": "Factor: x^2 - 25",
            "options": ["(x-5)(x+5)", "(x-25)(x+1)", "(x-5)(x-5)", "(x+5)(x+5)"],
            "correctAnswer": "(x-5)(x+5)",
            "difficulty": 1,
        },
        {
            "questionText": "Factor out the GCF: 4x^2 - 12x",
            "options": ["4x(x - 3)", "2x(2x - 6)", "4(x^2 - 3x)", "x(4x - 12)"],
            "correctAnswer": "4x(x - 3)",
            "difficulty": 2,
        },
        {
            "questionText": "Factor: x^2 - x - 12",
            "options": ["(x-4)(x+3)", "(x+4)(x-3)", "(x-2)(x+6)", "(x-6)(x+2)"],
            "correctAnswer": "(x-4)(x+3)",
            "difficulty": 3,
        },
        {
            "questionText": "Factor: 3x^2 - 10x - 8",
            "options": ["(3x+2)(x-4)", "(3x-2)(x+4)", "(3x+4)(x-2)", "(x+2)(3x-4)"],
            "correctAnswer": "(3x+2)(x-4)",
            "difficulty": 5,
        },
    ],
}

# ---------------------------------------------------------------------------
# Games — 2 game types x 8 hobbies x 4 topics = 64 games
# ---------------------------------------------------------------------------

# Per-hobby flavor text used to template scenarios: a noun/context, a verb,
# and a unit label so each hobby's scenario reads naturally while sharing
# the same underlying equation/math structure.
HOBBY_FLAVOR = {
    "gaming": {"noun": "attack power", "verb": "level up your character", "unit": "attack points", "subject": "your character"},
    "sports": {"noun": "final score", "verb": "win the match", "unit": "points", "subject": "your team"},
    "music": {"noun": "beat frequency", "verb": "mix the track", "unit": "Hz", "subject": "your song"},
    "art": {"noun": "canvas layers", "verb": "finish the mural", "unit": "brush strokes", "subject": "your painting"},
    "coding": {"noun": "server load", "verb": "ship the release", "unit": "requests/sec", "subject": "your app"},
    "anime": {"noun": "power level", "verb": "defeat the rival", "unit": "chakra points", "subject": "your hero"},
    "fitness": {"noun": "calories burned", "verb": "hit your goal", "unit": "calories", "subject": "your workout"},
    "cooking": {"noun": "batch yield", "verb": "prep the order", "unit": "servings", "subject": "your recipe"},
}


def title_case(s: str) -> str:
    return s[0].upper() + s[1:] if s else s


# --- Equation Solver game builders (one per topic, templated by hobby) ---

def equation_solver_content(topic_key: str, hobby: str) -> dict:
    f = HOBBY_FLAVOR[hobby]

    if topic_key == "linear-equations":
        # 10x + 15 = 85 -> x = 7 (from PRD gaming example), reuse a,b,c pattern
        a = 10
        b = 15
        target = 85
        answer = (target - b) // a  # 7
        return {
            "title": f"{title_case(f['noun'])} Calculator",
            "scenario": f"In {f['subject']}, the {f['noun']} is calculated as {a}x + {b}. You want to {f['verb']} by reaching {target} {f['unit']}. What's the value of x?",
            "equation": f"{a}x + {b} = {target}",
            "hints": [f"What's {target} - {b}?", f"Now divide by {a}"],
            "correctAnswer": str(answer),
        }

    if topic_key == "systems-of-equations":
        # x + y = 100, 2x + y = 150 -> x = 50, y = 50
        return {
            "title": f"Balance the {title_case(f['noun'])}",
            "scenario": f"{title_case(f['subject'])} draws from two sources that together contribute to {f['noun']}. Source totals follow x + y = 100 and 2x + y = 150. Solve for x to {f['verb']}.",
            "equation": "x + y = 100, 2x + y = 150",
            "hints": ["Subtract the first equation from the second to eliminate y.", "That gives x = 50; substitute back to check y."],
            "correctAnswer": "50",
        }

    if topic_key == "quadratics":
        # x^2 - 5x - 14 = 0 -> x = 7 or x = -2, take positive root as answer
        return {
            "title": f"{title_case(f['noun'])} Trajectory",
            "scenario": f"The {f['noun']} for {f['subject']} follows x^2 - 5x - 14 = 0 (in {f['unit']}). Find the positive value of x to {f['verb']}.",
            "equation": "x^2 - 5x - 14 = 0",
            "hints": ["Factor into two binomials that multiply to -14 and add to -5.", "The factors are (x - 7)(x + 2); take the positive root."],
            "correctAnswer": "7",
        }

    # factoring: x^2 + 6x + 8 -> factors (x+2)(x+4)
    return {
        "title": f"Factor the {title_case(f['noun'])} Formula",
        "scenario": f"{title_case(f['subject'])}'s {f['noun']} model simplifies from x^2 + 6x + 8 (in {f['unit']}). Factor it to {f['verb']} — what are the two numbers that multiply to 8 and add to 6?",
        "equation": "x^2 + 6x + 8 = (x + a)(x + b)",
        "hints": ["List factor pairs of 8: 1x8, 2x4.", "Which pair adds to 6? That gives (x+2)(x+4)."],
        "correctAnswer": "2 and 4",
    }


# --- Real-World Challenge game builders (4-5 MC questions per topic/hobby) ---

def real_world_challenge_content(topic_key: str, hobby: str) -> dict:
    f = HOBBY_FLAVOR[hobby]

    if topic_key == "linear-equations":
        return {
            "title": f"{title_case(f['noun'])} Challenge",
            "scenario": f"{title_case(f['subject'])} tracks its {f['noun']} using linear equations. Answer the questions below to {f['verb']}.",
            "questions": [
                {
                    "id": "q1",
                    "questionText": f"If {f['noun']} = 5x + 10 and you need 40 {f['unit']}, what is x?",
                    "options": ["x = 5", "x = 6", "x = 8", "x = 10"],
                    "correctAnswer": "x = 6",
                },
                {
                    "id": "q2",
                    "questionText": f"{title_case(f['subject'])} starts at 20 {f['unit']} and gains 4 per round. After how many rounds does it reach 48?",
                    "options": ["5", "6", "7", "8"],
                    "correctAnswer": "7",
                },
                {
                    "id": "q3",
                    "questionText": f"Solve for x: 3x - 4 = 2x + 5 (representing a balance point in {f['noun']}).",
                    "options": ["x = 5", "x = 7", "x = 9", "x = 11"],
                    "correctAnswer": "x = 9",
                },
                {
                    "id": "q4",
                    "questionText": f"If 2(x + 3) = 16 describes the {f['noun']} target, what is x?",
                    "options": ["x = 4", "x = 5", "x = 6", "x = 7"],
                    "correctAnswer": "x = 5",
                },
                {
                    "id": "q5",
                    "questionText": f"{title_case(f['subject'])} needs x such that 7x - 3 = 4x + 15. What is x?",
                    "options": ["x = 4", "x = 5", "x = 6", "x = 7"],
                    "correctAnswer": "x = 6",
                },
            ],
        }

    if topic_key == "systems-of-equations":
        return {
            "title": f"{title_case(f['noun'])} Systems Challenge",
            "scenario": f"{title_case(f['subject'])} balances two resources that both feed into {f['noun']}. Solve each system to {f['verb']}.",
            "questions": [
                {"id": "q1", "questionText": "x + y = 20, x - y = 4. What is x?", "options": ["x = 10", "x = 12", "x = 14", "x = 16"], "correctAnswer": "x = 12"},
                {"id": "q2", "questionText": "y = 2x, x + y = 30. What is x?", "options": ["x = 8", "x = 10", "x = 12", "x = 15"], "correctAnswer": "x = 10"},
                {"id": "q3", "questionText": "2x + y = 14, x - y = 1. What is y?", "options": ["y = 3", "y = 4", "y = 5", "y = 6"], "correctAnswer": "y = 4"},
                {"id": "q4", "questionText": "x + 3y = 18, x = 3y. What is y?", "options": ["y = 1", "y = 2", "y = 3", "y = 4"], "correctAnswer": "y = 3"},
                {"id": "q5", "questionText": "4x - y = 10, x + y = 5. What is x?", "options": ["x = 2", "x = 3", "x = 4", "x = 5"], "correctAnswer": "x = 3"},
            ],
        }

    if topic_key == "quadratics":
        return {
            "title": f"{title_case(f['noun'])} Projectile Challenge",
            "scenario": f"{title_case(f['subject'])}'s {f['noun']} rises and falls following a quadratic path. Solve each to {f['verb']}.",
            "questions": [
                {"id": "q1", "questionText": "x^2 - 9 = 0. What are the solutions?", "options": ["x = 3 or x = -3", "x = 9 or x = -9", "x = 3 only", "x = -3 only"], "correctAnswer": "x = 3 or x = -3"},
                {"id": "q2", "questionText": "x^2 - 4x = 0. What are the solutions?", "options": ["x = 0 or x = 4", "x = 0 or x = -4", "x = 4 only", "x = -4 only"], "correctAnswer": "x = 0 or x = 4"},
                {"id": "q3", "questionText": "x^2 - 5x + 4 = 0. What are the solutions?", "options": ["x = 1 or x = 4", "x = 2 or x = 2", "x = -1 or x = -4", "x = 4 or x = -1"], "correctAnswer": "x = 1 or x = 4"},
                {"id": "q4", "questionText": "A launch height follows h = -x^2 + 6x. At what positive x does h return to 0 (besides x=0)?", "options": ["x = 3", "x = 4", "x = 5", "x = 6"], "correctAnswer": "x = 6"},
                {"id": "q5", "questionText": "x^2 + 2x - 8 = 0. What are the solutions?", "options": ["x = 2 or x = -4", "x = -2 or x = 4", "x = 4 or x = 8", "x = -2 or x = -4"], "correctAnswer": "x = 2 or x = -4"},
            ],
        }

    # factoring
    return {
        "title": f"{title_case(f['noun'])} Factoring Challenge",
        "scenario": f"{title_case(f['subject'])} needs its {f['noun']} formula simplified. Factor each expression to {f['verb']}.",
        "questions": [
            {"id": "q1", "questionText": "Factor: x^2 + 8x + 15", "options": ["(x+3)(x+5)", "(x+1)(x+15)", "(x+5)(x+3)... same as A", "(x-3)(x-5)"], "correctAnswer": "(x+3)(x+5)"},
            {"id": "q2", "questionText": "Factor: x^2 - 36", "options": ["(x-6)(x+6)", "(x-36)(x+1)", "(x-6)(x-6)", "(x+6)(x+6)"], "correctAnswer": "(x-6)(x+6)"},
            {"id": "q3", "questionText": "Factor out the GCF: 9x^2 + 12x", "options": ["3x(3x + 4)", "3(3x^2 + 4x)", "9x(x + 12)", "x(9x + 12)"], "correctAnswer": "3x(3x + 4)"},
            {"id": "q4", "questionText": "Factor: x^2 - 2x - 15", "options": ["(x-5)(x+3)", "(x+5)(x-3)", "(x-1)(x-15)", "(x+1)(x+15)"], "correctAnswer": "(x-5)(x+3)"},
            {"id": "q5", "questionText": "Factor: 2x^2 + 5x + 2", "options": ["(2x+1)(x+2)", "(2x+2)(x+1)", "(x+1)(x+2)", "(2x+5)(x+1)"], "correctAnswer": "(2x+1)(x+2)"},
        ],
    }


def main():
    db = SessionLocal()
    try:
        print("Seeding MathFlow database...")

        # --- Topics: find-by-name then update-or-create for idempotency
        # (Topic.name has no unique constraint in the schema, so upsert()
        # isn't available; this achieves the same effect manually.)
        topic_records = {}
        for t in TOPICS:
            existing = db.query(Topic).filter(Topic.name == t["name"]).first()
            if existing:
                existing.subject = "math"
                existing.description = t["description"]
                existing.order_num = t["orderNum"]
                topic = existing
            else:
                topic = Topic(
                    name=t["name"],
                    subject="math",
                    description=t["description"],
                    order_num=t["orderNum"],
                )
                db.add(topic)
            db.commit()
            db.refresh(topic)
            topic_records[t["key"]] = topic
            print(f"  Topic ready: {topic.name} ({topic.id})")

        # --- Pretests: delete-then-create per topic for idempotency ---
        for t in TOPICS:
            topic = topic_records[t["key"]]
            db.query(Pretest).filter(Pretest.topic_id == topic.id).delete()
            rows = PRETESTS[t["key"]]
            for q in rows:
                db.add(
                    Pretest(
                        topic_id=topic.id,
                        question_text=q["questionText"],
                        question_type="multiple_choice",
                        options=q["options"],
                        correct_answer=q["correctAnswer"],
                    )
                )
            db.commit()
            print(f"  Seeded {len(rows)} pretest questions for {topic.name}")

        # --- Quizzes: delete-then-create per topic for idempotency ---
        for t in TOPICS:
            topic = topic_records[t["key"]]
            db.query(Quiz).filter(Quiz.topic_id == topic.id).delete()
            rows = QUIZZES[t["key"]]
            for q in rows:
                db.add(
                    Quiz(
                        topic_id=topic.id,
                        question_text=q["questionText"],
                        options=q["options"],
                        correct_answer=q["correctAnswer"],
                        difficulty=q["difficulty"],
                    )
                )
            db.commit()
            print(f"  Seeded {len(rows)} quiz questions for {topic.name}")

        # --- Games: delete-then-create per topic for idempotency ---
        total_games = 0
        for t in TOPICS:
            topic = topic_records[t["key"]]
            db.query(Game).filter(Game.topic_id == topic.id).delete()

            game_rows = []
            for hobby in HOBBIES:
                game_rows.append(
                    Game(
                        topic_id=topic.id,
                        game_type="equation_solver",
                        hobby=hobby,
                        content=equation_solver_content(t["key"], hobby),
                    )
                )
                game_rows.append(
                    Game(
                        topic_id=topic.id,
                        game_type="real_world_challenge",
                        hobby=hobby,
                        content=real_world_challenge_content(t["key"], hobby),
                    )
                )

            db.add_all(game_rows)
            db.commit()
            total_games += len(game_rows)
            print(f"  Seeded {len(game_rows)} games for {topic.name}")

        print(
            f"Done. Seeded {len(TOPICS)} topics, 20 pretest questions, "
            f"20 quiz questions, {total_games} games."
        )
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    main()
